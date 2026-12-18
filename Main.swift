import SwiftUI
import WebKit
import UIKit
import BackgroundTasks

struct Profile: Codable, Identifiable, Equatable {
    var id = UUID()
    var name: String
    var group: String
    var linked: Bool? = nil
}
struct Palette: Identifiable {
    let id: String
    let name: String
    let hex: String
    let chromeHex: String
    let surface: String
    let ink: String
    let dark: Bool
    var color: Color { Color(uiColor: UIColor(rgb: hex)) }
    static let all = [
        Palette(id:"original",name:"أزرق هادئ",hex:"315D78",chromeHex:"173D57",surface:"EEF3F7",ink:"172B3A",dark:false),
        Palette(id:"sand",name:"رملي دافئ",hex:"806247",chromeHex:"594330",surface:"F1E9DD",ink:"34291E",dark:false),
        Palette(id:"night",name:"ليل فحمي",hex:"687B91",chromeHex:"202226",surface:"11151B",ink:"F2F5F8",dark:true),
        Palette(id:"violet",name:"بنفسجي هادئ",hex:"7659A8",chromeHex:"35294B",surface:"F0ECF7",ink:"2A2338",dark:false)
    ]
}
extension UIColor {
    convenience init(rgb: String) { let n = UInt32(rgb,radix:16) ?? 0; self.init(red: CGFloat((n >> 16)&255)/255,green:CGFloat((n >> 8)&255)/255,blue:CGFloat(n&255)/255,alpha:1) }
}
@MainActor final class Preferences: ObservableObject {
    @Published var theme = "original" { didSet { UserDefaults.standard.set(theme,forKey:"nz.theme") } }
    @Published var followsSystem = UserDefaults.standard.bool(forKey: "nz.theme.followsSystem") {
        didSet { UserDefaults.standard.set(followsSystem, forKey: "nz.theme.followsSystem") }
    }
    @Published var systemIsDark = false
    @Published var normalScale = UserDefaults.standard.object(forKey:"nz.scale.normal") as? Double ?? (UserDefaults.standard.object(forKey:"nz.scale") as? Double ?? 1) { didSet { UserDefaults.standard.set(normalScale,forKey:"nz.scale.normal") } }
    @Published var desktopScale = UserDefaults.standard.object(forKey:"nz.scale.desktop") as? Double ?? 1 { didSet { UserDefaults.standard.set(desktopScale,forKey:"nz.scale.desktop") } }
    var scale: Double { desktop ? desktopScale : normalScale }
    func setScale(_ value: Double) { if desktop { desktopScale=value } else { normalScale=value } }
    @Published var opacity = UserDefaults.standard.object(forKey:"nz.opacity") as? Double ?? 0.35 { didSet { UserDefaults.standard.set(opacity,forKey:"nz.opacity") } }
    @Published var desktop = UserDefaults.standard.bool(forKey:"nz.desktop") { didSet { UserDefaults.standard.set(desktop,forKey:"nz.desktop") } }
    @Published var pinchZoom = UserDefaults.standard.bool(forKey:"nz.pinchZoom") { didSet { UserDefaults.standard.set(pinchZoom,forKey:"nz.pinchZoom") } }
    @Published var keyboard = UserDefaults.standard.object(forKey:"nz.keyboard") as? Bool ?? true { didSet { UserDefaults.standard.set(keyboard,forKey:"nz.keyboard") } }
    @Published var profiles: [Profile] = (try? JSONDecoder().decode([Profile].self,from:UserDefaults.standard.data(forKey:"nz.profiles") ?? Data())) ?? [] { didSet { UserDefaults.standard.set(try? JSONEncoder().encode(profiles),forKey:"nz.profiles") } }
    var palette: Palette {
        let resolved = followsSystem ? (systemIsDark ? "night" : "original") : theme
        return Palette.all.first { $0.id == resolved } ?? Palette.all[0]
    }

    init() {
        let defaults = UserDefaults.standard
        guard let savedTheme = defaults.string(forKey: "nz.theme") else { return }
        if ["auto", "automatic", "system"].contains(savedTheme) {
            followsSystem = true
            defaults.set(true, forKey: "nz.theme.followsSystem")
            defaults.set(theme, forKey: "nz.theme")
            return
        }
        theme = Palette.all.contains(where: { $0.id == savedTheme }) ? savedTheme : "original"
        if theme != savedTheme { defaults.set(theme, forKey: "nz.theme") }
    }

    func reset() { theme="original"; followsSystem=false; normalScale=1; desktopScale=1; opacity=0.35; desktop=false; keyboard=true; pinchZoom=false }
}

enum PendingChanges {
    case none, present, unavailable
}

@MainActor final class Browser: NSObject, ObservableObject, WKNavigationDelegate, WKUIDelegate {
    let web: WKWebView
    @Published var error: String? = nil
    @Published var back = false
    @Published var busy = false
    @Published var authenticatedName: String? = nil
    @Published var authenticatedGroup: String? = nil
    @Published var loginRequired = true
    @Published var pending = 0
    let profileID: UUID
    private(set) var lostWebContext = false
    private static let homeURL = URL(string: "https://nazem-plus.com/")!
    private var active = false
    private var identityTimer: Timer?
    private var inspection: UUID?
    private var navigationObservations: [NSKeyValueObservation] = []
    private var navigationGeneration = 0
    private var currentNavigation: WKNavigation?
    private var restore: [String: Any]?
    private var settings = "{}"
    private var desktopMode: Bool
    init(profile: Profile, desktop: Bool = false) {
        profileID = profile.id
        desktopMode = desktop
        let c = WKWebViewConfiguration()
        c.defaultWebpagePreferences.preferredContentMode = desktop ? .desktop : .mobile
        c.websiteDataStore = WKWebsiteDataStore(forIdentifier:profile.id)
        c.ignoresViewportScaleLimits = true
        let fixedViewport = """
        (() => {
          if (location.origin !== 'https://nazem-plus.com') return;
          const fix = () => {
            const head = document.head;
            if (!head) return;
            const viewport = head.querySelector('meta[name="viewport"]') || document.createElement('meta');
            if (!viewport.isConnected) {
              viewport.name = 'viewport';
              viewport.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
              head.append(viewport);
            }
            const options = viewport.content.split(',').map(value => value.trim())
              .filter(value => /^(viewport-fit|interactive-widget)\\s*=/i.test(value));
            const fixed = ['width=device-width', 'initial-scale=1', 'minimum-scale=1',
              'maximum-scale=1', 'user-scalable=no', ...options].join(', ');
            if (viewport.content !== fixed) viewport.content = fixed;
          };
          if (document.head) fix();
          else document.addEventListener('DOMContentLoaded', fix, {once: true});
        })();
        """
        c.userContentController.addUserScript(WKUserScript(source: fixedViewport, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        if let u=Bundle.main.url(forResource:"nazem-ui",withExtension:"js"),let js=try? String(contentsOf:u,encoding:.utf8) {
            let initializeProfile = "\nwindow.__nazemUI?.apply({profileId: '\(profile.id.uuidString)'});"
            c.userContentController.addUserScript(WKUserScript(source:js+initializeProfile,injectionTime:.atDocumentEnd,forMainFrameOnly:true))
        }
        if let extra=Bundle.main.url(forResource:"nazem-v39",withExtension:"js"),let code=try? String(contentsOf:extra,encoding:.utf8) {
            c.userContentController.addUserScript(WKUserScript(source:code,injectionTime:.atDocumentEnd,forMainFrameOnly:true))
        }
        web=WKWebView(frame:.zero,configuration:c)
        super.init()
        web.pageZoom = 1
        web.navigationDelegate=self; web.uiDelegate=self
        navigationObservations = [
            web.observe(\.canGoBack, options: [.new]) { [weak self] _, _ in
                Task { @MainActor in self?.refreshBackAvailability() }
            },
            web.observe(\.url, options: [.new]) { [weak self] _, _ in
                Task { @MainActor in self?.refreshBackAvailability() }
            }
        ]
        web.allowsBackForwardNavigationGestures=false
        web.allowsLinkPreview=false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.isScrollEnabled = true
        web.scrollView.pinchGestureRecognizer?.isEnabled = false
        web.scrollView.bouncesZoom = false
        web.scrollView.alwaysBounceHorizontal=false
        web.scrollView.showsHorizontalScrollIndicator=false
        web.scrollView.isDirectionalLockEnabled=false
        web.scrollView.keyboardDismissMode = .interactive
        // Start with the normal login route. Existing sessions are handled by the original site.
        web.load(URLRequest(url: Self.homeURL))
    }
    deinit { identityTimer?.invalidate() }

    private var isSitePage: Bool {
        web.url?.scheme == Self.homeURL.scheme && web.url?.host == Self.homeURL.host
            && (web.url?.port == nil || web.url?.port == 443)
    }

    func setActive(_ flag: Bool) {
        guard active != flag else { return }
        active = flag
        identityTimer?.invalidate()
        identityTimer = nil
        inspection = nil
        if flag {
            inspect()
            identityTimer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
                Task { @MainActor in self?.inspect() }
            }
        }
    }

    func inspect() {
        guard active, isSitePage, !busy, inspection == nil else { return }
        refreshBackAvailability()
        let request = UUID()
        inspection = request
        web.evaluateJavaScript("window.__nazemUI ? JSON.stringify(window.__nazemUI.accountInfo()) : null") { [weak self] result,_ in
            guard let self, self.inspection == request else { return }
            self.inspection = nil
            guard self.active, self.isSitePage,
                  let raw = result as? String, let data = raw.data(using: .utf8),
                  let v = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return }
            let logged=v["authenticated"] as? Bool ?? false
            if v["logout"] as? Bool == true {
                Daily.shared.forget(self.profileID)
            } else if logged,let uid=v["uid"] as? String,!uid.isEmpty {
                Daily.shared.select(self.profileID,uid:uid)
            } else if !logged,self.web.url?.path=="/login" {
                Task { await Daily.shared.restore(self.profileID,web:self.web) }
            }
            if self.loginRequired == logged { self.loginRequired = !logged }
            let count=v["pending"] as? Int ?? 0
            if self.pending != count {self.pending=count}
            if logged,let n=v["name"] as? String,!n.isEmpty {
                let g=v["group"] as? String
                if self.authenticatedName != n {self.authenticatedName=n}
                if self.authenticatedGroup != g {self.authenticatedGroup=g}
            } else {self.authenticatedName=nil;self.authenticatedGroup=nil}
        }
    }

    private func refreshBackAvailability() {
        if web.canGoBack { back = true; return }
        guard isSitePage else { back = false; return }
        let generation = navigationGeneration
        let url = web.url
        web.evaluateJavaScript("history.length > 1 && (location.pathname !== '/' || location.hash.length > 1)") { [weak self] value, _ in
            guard let self, self.navigationGeneration == generation, self.web.url == url else { return }
            self.back = self.web.canGoBack || (value as? Bool == true)
        }
    }
    func apply(_ p: Preferences) {
        let a=p.palette
        let d:[String:Any]=["theme":a.id,"primary":"#"+a.hex,"surface":"#"+a.surface,"ink":"#"+a.ink,"dark":a.dark,"opacity":p.opacity,"desktop":p.desktop,"keyboard":p.keyboard,"pinchZoom":p.pinchZoom,"scale":1,"profileId":profileID.uuidString]
        if let data=try? JSONSerialization.data(withJSONObject:d),let json=String(data:data,encoding:.utf8) { settings=json }
        if web.scrollView.pinchGestureRecognizer?.isEnabled != p.pinchZoom {
            web.scrollView.pinchGestureRecognizer?.isEnabled = p.pinchZoom
            if !p.pinchZoom { web.scrollView.setZoomScale(1, animated: false) }
        }
        web.scrollView.bouncesZoom = p.pinchZoom
        let newZoom = CGFloat(p.desktop ? max(0.75, min(1.75, p.desktopScale)) : 1.0)
        if abs(web.pageZoom - newZoom) > 0.001 { web.pageZoom = newZoom }
        web.configuration.defaultWebpagePreferences.preferredContentMode = p.desktop ? .desktop : .mobile
        let changedMode = desktopMode != p.desktop
        desktopMode = p.desktop
        applyPageSettings()
        if changedMode && isSitePage && !busy { web.reload() }
    }

    private func applyPageSettings() {
        guard isSitePage else { return }
        web.evaluateJavaScript("window.__nazemUI?.apply(\(settings))", completionHandler: nil)
    }

    func checkPending(_ completion: @escaping (PendingChanges) -> Void) {
        if lostWebContext {
            completion(pending == 0 ? .none : .present)
            return
        }
        guard isSitePage else {
            completion(pending == 0 ? .none : .unavailable)
            return
        }
        let generation = navigationGeneration
        let pendingState = """
        window.__nazemUI ? { count: window.__nazemUI.pendingCount(), saving: window.__nazemUI.isSaving() } : null
        """
        web.evaluateJavaScript(pendingState) { [weak self] value, _ in
            guard let self, self.navigationGeneration == generation else {
                completion(.unavailable)
                return
            }
            if self.isSitePage, let state = value as? [String: Any],
               let count = state["count"] as? Int, count >= 0, let saving = state["saving"] as? Bool {
                self.pending = count
                completion(count > 0 ? .present : (saving ? .unavailable : .none))
            } else {
                completion(self.error != nil && self.pending == 0 ? .none : .unavailable)
            }
        }
    }

    func discardPending(_ completion: @escaping (Bool) -> Void) {
        if lostWebContext {
            // WebKit terminated the document and its in-memory drafts. The explicit
            // confirmation acknowledges that a new document cannot restore them.
            pending = 0
            completion(true)
            return
        }
        guard isSitePage else { completion(false); return }
        let generation = navigationGeneration
        web.callAsyncJavaScript(
            "return (await window.__nazemUI?.discardPending(true)) === true && window.__nazemUI.pendingCount() === 0",
            arguments: [:], in: nil, in: .page
        ) { [weak self] result in
            guard let self, self.navigationGeneration == generation, self.isSitePage else {
                completion(false)
                return
            }
            let cleared = (try? result.get()) as? Bool ?? false
            if cleared { self.pending = 0 }
            completion(cleared)
        }
    }

    func preservePending(forRefresh: Bool, completion: @escaping (Bool) -> Void) {
        guard isSitePage, !lostWebContext else { completion(false); return }
        let generation = navigationGeneration
        let operation = forRefresh
            ? "return (await window.__nazemUI?.refreshPreservingDrafts()) === true"
            : "return window.__nazemUI?.isSaving() === false"
        web.callAsyncJavaScript(operation, arguments: [:], in: nil, in: .page) { [weak self] result in
            guard let self, self.navigationGeneration == generation, self.isSitePage else {
                completion(false)
                return
            }
            completion((try? result.get()) as? Bool == true)
        }
    }

    func goBackOne(_ completion: @escaping () -> Void) {
        guard !web.isLoading else { completion(); return }
        if web.canGoBack {
            web.goBack()
            completion()
            return
        }
        guard isSitePage else { completion(); return }
        // Vue Router can add same-document entries that aren't visible in the WebKit list.
        web.evaluateJavaScript("if (history.length > 1 && (location.pathname !== '/' || location.hash.length > 1)) history.back()") { _, _ in
            completion()
        }
    }

    func reload(_ completion: @escaping () -> Void) {
        guard !web.isLoading else { completion(); return }
        guard isSitePage, !lostWebContext else {
            if web.url == nil { web.load(URLRequest(url: Self.homeURL)) }
            else { web.reload() }
            completion()
            return
        }
        let generation = navigationGeneration
        web.evaluateJavaScript("window.__nazemUI?.position()") { [weak self] result, _ in
            defer { completion() }
            guard let self, self.navigationGeneration == generation else { return }
            self.restore = result as? [String: Any]
            self.web.reload()
        }
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        currentNavigation = navigation
        navigationGeneration += 1
        inspection = nil
        busy = true
        error = nil
    }

    func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!) {
        guard navigation === currentNavigation else { return }
        currentNavigation = nil
        lostWebContext = false
        busy = false
        refreshBackAvailability()
        error = nil
        applyPageSettings()
        inspect()
        let position = restore
        restore = nil
        if isSitePage, let position {
            web.callAsyncJavaScript("window.__nazemUI?.restore(position)", arguments: ["position": position],
                                    in: nil, in: .page) { _ in }
        }
    }

    private func fail(_ navigation: WKNavigation?, error: Error) {
        guard navigation === currentNavigation else { return }
        currentNavigation = nil
        restore = nil
        busy = false
        if (error as NSError).code != NSURLErrorCancelled { self.error = error.localizedDescription }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        fail(navigation, error: error)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        fail(navigation, error: error)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        navigationGeneration += 1
        inspection = nil
        currentNavigation = nil
        restore = nil
        lostWebContext = true
        busy = false
        error = "توقفت صفحة الموقع. أعد تحميلها ثم تحقق من حالة الحفظ في السجل."
    }
    // Keep user-initiated HTTPS links in this account's WKWebView. Script-driven popups are suppressed.
    // OAuth, report downloads, and third-party services must be checked in a test account.
    func webView(_ webView:WKWebView,createWebViewWith configuration:WKWebViewConfiguration,for navigationAction:WKNavigationAction,windowFeatures:WKWindowFeatures)->WKWebView? {
        if navigationAction.targetFrame == nil,
           navigationAction.navigationType == .linkActivated,
           navigationAction.request.url?.scheme == "https" {
            webView.load(navigationAction.request)
        }
        return nil
    }
    func webView(_ webView:WKWebView,decidePolicyFor navigationAction:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        guard let url=navigationAction.request.url else {decisionHandler(.cancel);return}
        let scheme=(url.scheme ?? "").lowercased()
        if scheme == "https" || scheme == "about" || scheme == "blob" {decisionHandler(.allow);return}
        // Keep unrelated external schemes from launching another browser or app automatically.
        decisionHandler(.cancel)
    }
    func webView(_ webView:WKWebView,contextMenuConfigurationForElement elementInfo:WKContextMenuElementInfo,completionHandler:@escaping (UIContextMenuConfiguration?)->Void) {
        // Remove system link previews. Native editing in ordinary form fields remains available.
        if elementInfo.linkURL != nil {completionHandler(nil);return}
        completionHandler(nil)
    }
    func webView(_ webView:WKWebView,runJavaScriptAlertPanelWithMessage message:String,initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping ()->Void) {
        guard let vc=webView.window?.rootViewController else { completionHandler(); return }; var top=vc; while let next=top.presentedViewController {top=next}; let alert=UIAlertController(title:"ناظم",message:message,preferredStyle:.alert); alert.addAction(UIAlertAction(title:"موافق",style:.default){_ in completionHandler()}); top.present(alert,animated:true)
    }
    func webView(_ webView:WKWebView,runJavaScriptConfirmPanelWithMessage message:String,initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping (Bool)->Void) {
        guard let vc=webView.window?.rootViewController else { completionHandler(false); return }; var top=vc; while let next=top.presentedViewController {top=next}; let alert=UIAlertController(title:"ناظم",message:message,preferredStyle:.alert); alert.addAction(UIAlertAction(title:"إلغاء",style:.cancel){_ in completionHandler(false)}); alert.addAction(UIAlertAction(title:"موافق",style:.default){_ in completionHandler(true)}); top.present(alert,animated:true)
    }
}
// Compatibility: legacy WebSurface remains available for diagnostics.
struct WebSurface: UIViewRepresentable {
    let web: WKWebView
    func makeUIView(context:Context)->WKWebView { web }
    func updateUIView(_ v:WKWebView,context:Context) {}
}
struct Surface: ViewModifier {
    var opacity:Double
    var color:Color
    func body(content:Content)->some View {
        fallback(content)
    }
    private func fallback(_ content:Content)->some View {
        content.background(color.opacity(min(0.18, max(0.06, opacity * 0.22))),in:RoundedRectangle(cornerRadius:20))
            .overlay(RoundedRectangle(cornerRadius:20).strokeBorder(color.opacity(0.18),lineWidth:1))
    }
}
@main struct NazemApp:App {
    @UIApplicationDelegateAdaptor(AlertDelegate.self) var delegate
    @StateObject private var daily=Daily.shared
    @StateObject private var p=Preferences()
    var body: some Scene {
        WindowGroup {
            MainScreen()
                .onAppear { daily.schedule() }
                .sheet(isPresented:$daily.show) {
                    NavigationStack { DailyScreen() }.environment(\.layoutDirection,.rightToLeft)
                }
                .environmentObject(p)
                .tint(p.palette.color)
                .preferredColorScheme(p.followsSystem ? nil : (p.palette.dark ? .dark : .light))
        }
        .backgroundTask(.appRefresh("com.nazemviewer.qa32.daily")) {
            await Daily.shared.tick()
            await Daily.shared.schedule()
        }
    }
}

private enum BrowserAction {
    case accounts, switchAccount(Profile), reload, back

    var discardTitle: String {
        switch self {
        case .accounts, .switchAccount: return "تغيير الحساب دون حفظ"
        case .reload: return "تأكيد التحديث دون حفظ"
        case .back: return "الرجوع دون حفظ"
        }
    }

    var preserveTitle: String? {
        switch self {
        case .accounts, .switchAccount: return "متابعة مع إبقاء المسودات"
        case .reload: return "تحديث السجل مع إبقاء المسودات"
        case .back: return nil
        }
    }
}

private struct BrowserTransition {
    let id = UUID()
    let source: Browser
    let action: BrowserAction
}

struct MainScreen:View {
    @EnvironmentObject var p:Preferences
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.colorScheme) private var colorScheme
    @State private var profile:Profile?
    @State private var browser:Browser?
    @State private var browsers:[UUID:Browser]=[:]
    @State private var linkedRequest:UUID?
    @State private var choose=true
    @State private var showSettings=false
    @State private var transition: BrowserTransition?
    @State private var showConfirmation = false
    @State private var resolvingDrafts = false
    @State private var transitionError = ""
    @State private var showTransitionError = false
    var body: some View {
        transitionConfirmation
            .onChange(of: showConfirmation) { presented in
                if !presented, !resolvingDrafts, let transition { finish(transition) }
            }
            .alert("تعذر المتابعة", isPresented: $showTransitionError) {
                Button("البقاء للتحقق", role: .cancel) {}
            } message: {
                Text(transitionError)
            }
    }

    private var transitionConfirmation: some View {
        observedSettings
            .confirmationDialog("تغييرات غير محفوظة", isPresented: $showConfirmation,
                                titleVisibility: .visible, presenting: transition) { request in
                if !request.source.lostWebContext, let title = request.action.preserveTitle {
                    Button(title) { keepDraftsAndContinue(request) }
                }
                Button(request.action.discardTitle, role: .destructive) { discardAndContinue(request) }
                Button("البقاء للحفظ", role: .cancel) { finish(request) }
            } message: { request in
                if request.source.lostWebContext {
                    Text("توقفت صفحة الموقع وفُقدت المسودات الموجودة في ذاكرتها. تحقق من حالة السجل بعد المتابعة.")
                } else {
                    Text("لديك تعديلات معلقة. المتابعة دون حفظ تلغي المسودات المحلية بعد التحقق من حالة السجل.")
                }
            }
    }

    private var observedSettings: some View {
        presentedContent
            .onChange(of: p.theme) { _ in apply() }
            .onChange(of: p.followsSystem) { _ in apply() }
            .onChange(of: colorScheme) { appearance in p.systemIsDark = appearance == .dark }
            .onChange(of: p.systemIsDark) { _ in if p.followsSystem { apply() } }
            .onAppear { p.systemIsDark = colorScheme == .dark }
            .onChange(of: p.normalScale) { _ in apply() }
            .onChange(of: p.desktopScale) { _ in apply() }
            .onChange(of: p.opacity) { _ in apply() }
            .onChange(of: p.desktop) { _ in apply() }
            .onChange(of: p.keyboard) { _ in apply() }
            .onChange(of: p.pinchZoom) { _ in apply() }
    }

    private var presentedContent: some View {
        mainContent
            .sheet(isPresented: $showSettings) {
                SettingsScreen().environmentObject(p).presentationDragIndicator(.visible)
            }
            .onChange(of: scenePhase) { phase in
                browser?.setActive(!choose && phase == .active)
                Daily.shared.phaseChanged(phase) }
            .onChange(of: p.profiles) { _ in
                if let current = profile, let updated = p.profiles.first(where: { $0.id == current.id }) {
                    profile = updated
                }
            }
    }

    private var mainContent: some View {
        ZStack {
            Color(uiColor: UIColor(rgb: p.palette.surface)).ignoresSafeArea()
            if let b = browser, let selected = profile, !choose {
                browserContent(b, selected: selected)
            }
            if choose {
                accountContent
            }
        }
    }

    private func browserContent(_ b: Browser, selected: Profile) -> some View {
        return BrowserScreen(browser: b, profile: selected, profiles: p.profiles,
                             choose: { request(.accounts, from: b) },
                             switchAccount: { account in request(.switchAccount(account), from: b) },
                             settings: { showSettings = true },
                             reload: { request(.reload, from: b) },
                             goBack: { request(.back, from: b) },
                             transitioning: transition != nil)
            .id(b.profileID)
            .onAppear { b.setActive(scenePhase == .active) }
            .onDisappear { b.setActive(false) }
            .onReceive(b.$authenticatedName) { _ in Task { @MainActor in sync(b) } }
            .onReceive(b.$authenticatedGroup) { _ in Task { @MainActor in sync(b) } }
            .onReceive(b.$loginRequired) { _ in Task { @MainActor in sync(b) } }
    }

    private var accountContent: some View {
        let closeAction: (() -> Void)? = browser == nil ? nil : {
            withAnimation(.spring(response: 0.35, dampingFraction: 0.85)) { choose = false }
        }
        return AccountScreen(current: profile, open: open,
                             link: { a in linkedRequest = a.id; open(a) },
                             remove: remove, settings: { showSettings = true },
                             close: closeAction)
            .transition(.move(edge: .bottom).combined(with: .opacity))
    }

    private func request(_ action: BrowserAction, from source: Browser) {
        guard transition == nil, browser === source else { return }
        if case .switchAccount(let account) = action, account.id == source.profileID { return }
        let request = BrowserTransition(source: source, action: action)
        transition = request
        source.checkPending { state in
            guard transition?.id == request.id, browser === source else { return }
            switch state {
            case .none: proceed(request)
            case .present: showConfirmation = true
            case .unavailable:
                finish(request)
                reportTransitionError("تعذر التحقق من حالة التعديلات المعلقة. بقيت الصفحة الحالية مفتوحة.")
            }
        }
    }

    private func discardAndContinue(_ request: BrowserTransition) {
        guard transition?.id == request.id, browser === request.source else { return }
        resolvingDrafts = true
        request.source.discardPending { cleared in
            guard transition?.id == request.id, browser === request.source else { return }
            if cleared { proceed(request) }
            else {
                finish(request)
                reportTransitionError("تعذر إلغاء التغييرات المعلقة. راجع حالة الحفظ في الصفحة الحالية.")
            }
        }
    }

    private func keepDraftsAndContinue(_ request: BrowserTransition) {
        guard transition?.id == request.id, browser === request.source else { return }
        let needsRefresh: Bool
        if case .reload = request.action { needsRefresh = true } else { needsRefresh = false }
        resolvingDrafts = true
        request.source.preservePending(forRefresh: needsRefresh) { preserved in
            guard transition?.id == request.id, browser === request.source else { return }
            if preserved && !needsRefresh {
                proceed(request)
            } else {
                finish(request)
                if !preserved {
                    reportTransitionError("تعذر إكمال العملية مع إبقاء المسودات. انتظر انتهاء الحفظ أو راجع السجل ثم حاول مجددًا.")
                }
            }
        }
    }

    private func proceed(_ request: BrowserTransition) {
        switch request.action {
        case .accounts:
            request.source.setActive(false)
            choose = true
            finish(request)
        case .switchAccount(let account):
            open(account)
            finish(request)
        case .reload: request.source.reload { finish(request) }
        case .back: request.source.goBackOne { finish(request) }
        }
    }

    private func finish(_ request: BrowserTransition) {
        guard transition?.id == request.id else { return }
        transition = nil
        resolvingDrafts = false
        showConfirmation = false
    }

    private func reportTransitionError(_ message: String) {
        transitionError = message
        showTransitionError = true
    }

    func apply(){browser?.apply(p)}
    func open(_ a:Profile){
        guard let account = p.profiles.first(where: { $0.id == a.id }) else { return }
        let next = browsers[account.id] ?? Browser(profile: account, desktop: p.desktop)
        if browser !== next { browser?.setActive(false) }
        browsers[account.id] = next
        Daily.shared.select(account.id)
        profile = account
        browser = next
        next.apply(p)
        choose = false
        next.setActive(scenePhase == .active)
    }
    func sync(_ b:Browser){
        guard browser === b, !b.loginRequired, let n=b.authenticatedName,!n.isEmpty,let i=p.profiles.firstIndex(where:{$0.id==b.profileID}) else{return}
        if p.profiles[i].linked != false || linkedRequest==b.profileID {
            if p.profiles[i].name != n {p.profiles[i].name=n}
            if let group=b.authenticatedGroup,!group.isEmpty,p.profiles[i].group != group {p.profiles[i].group=group}
            linkedRequest=nil
        }
    }
    func remove(_ a:Profile){
        guard (browsers[a.id]?.pending ?? 0) == 0 else {
            reportTransitionError("افتح الحساب واحفظ تعديلاته أو ألغها قبل حذفه من الجهاز.")
            return
        }
        Daily.shared.forget(a.id)
        browsers[a.id]?.setActive(false)
        if profile?.id==a.id {browser=nil;profile=nil;choose=true}
        browsers.removeValue(forKey:a.id);p.profiles.removeAll(where:{$0.id==a.id})
        // Remove only this account's local website data, not the server account.
        let store=WKWebsiteDataStore(forIdentifier:a.id)
        store.removeData(ofTypes:WKWebsiteDataStore.allWebsiteDataTypes(),modifiedSince:Date.distantPast,completionHandler:{})
    }
}
struct BrowserScreen:View {
    @EnvironmentObject var p:Preferences
    @ObservedObject var browser:Browser
    let profile:Profile
    let profiles:[Profile]
    let choose:()->Void
    let switchAccount:(Profile)->Void
    let settings:()->Void
    let reload:()->Void
    let goBack:()->Void
    let transitioning: Bool
    var body:some View {
        VStack(spacing:0){
            HStack(spacing:8){
                Button(action:settings){
                    Image(systemName:"gearshape")
                        .font(.system(size:17,weight:.semibold))
                        .frame(width:48,height:48)
                        .background(.white.opacity(0.10),in:RoundedRectangle(cornerRadius:15,style:.continuous))
                        .overlay(RoundedRectangle(cornerRadius:15,style:.continuous).strokeBorder(.white.opacity(0.16),lineWidth:1))
                }.accessibilityLabel("الإعدادات")
                HStack(spacing:5){
                    BrowserActionButton(title:"رجوع",systemImage:"arrow.uturn.backward",enabled:browser.back && !browser.busy,action:goBack)
                        .accessibilityHint("يفتح الصفحة السابقة")
                    BrowserActionButton(title:"تحديث",systemImage:"arrow.clockwise",enabled:!browser.busy,action:reload)
                        .accessibilityHint("يعيد تحميل صفحة الموقع الحالية")
                }
                Spacer(minLength:0)
                Menu {
                    ForEach(profiles) { account in
                        Button(action:{switchAccount(account)}) {
                            if account.id == profile.id {Label(account.name,systemImage:"checkmark")}
                            else {Text(account.name)}
                        }
                    }
                    Divider()
                    Button("إدارة الحسابات",action:choose)
                } label: {
                    HStack(spacing:4){Text("الحسابات").font(.subheadline.weight(.semibold)).lineLimit(1);Image(systemName:"chevron.down").font(.caption2)}
                        .fixedSize(horizontal:true,vertical:false).padding(.horizontal,8).frame(minHeight:48)
                        .background(.white.opacity(0.10),in:RoundedRectangle(cornerRadius:15,style:.continuous))
                        .overlay(RoundedRectangle(cornerRadius:15,style:.continuous).strokeBorder(.white.opacity(0.16),lineWidth:1))
                }.accessibilityLabel("الحسابات")
            }
            .foregroundStyle(.white)
            .padding(.horizontal,7)
            .background(Color(uiColor:UIColor(rgb:p.palette.chromeHex)).opacity(0.97),in:RoundedRectangle(cornerRadius:22,style:.continuous))
            .overlay(RoundedRectangle(cornerRadius:22,style:.continuous).strokeBorder(.white.opacity(0.20),lineWidth:1))
            .shadow(color:.black.opacity(0.12),radius:9,y:3)
            .padding(.horizontal,9).padding(.vertical,6)
            .disabled(transitioning)
            if browser.busy {ProgressView().progressViewStyle(.linear)}
            if let error=browser.error {Text(error).font(.caption).padding(8);Button("إعادة المحاولة",action:reload).disabled(transitioning)}
            WebSurface(web: browser.web)
                .id(browser.profileID)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .allowsHitTesting(!transitioning)
        }.background(Color(uiColor:UIColor(rgb:p.palette.chromeHex)).ignoresSafeArea(edges:.top))
    }
}
private struct BrowserActionButton:View {
    let title:String
    let systemImage:String
    let enabled:Bool
    let action:()->Void
    var body:some View {
        Button(action:action){
            Label(title,systemImage:systemImage)
                .font(.system(size:14,weight:.semibold))
                .labelStyle(.titleAndIcon)
                .lineLimit(1)
                .fixedSize(horizontal:true,vertical:false)
                .foregroundStyle(.white.opacity(enabled ? 1 : 0.68))
                .padding(.horizontal,9)
                .frame(minWidth:76,minHeight:48)
                .background(.white.opacity(enabled ? 0.16 : 0.08),in:RoundedRectangle(cornerRadius:15,style:.continuous))
                .overlay(RoundedRectangle(cornerRadius:15,style:.continuous).strokeBorder(.white.opacity(enabled ? 0.22 : 0.12),lineWidth:1))
        }
        .buttonStyle(.plain)
        .disabled(!enabled)
        .accessibilityLabel(title == "رجوع" ? "رجوع للصفحة السابقة" : "تحديث الصفحة")
    }
}
struct AccountScreen:View {
    @EnvironmentObject var p:Preferences
    let current:Profile?
    let open:(Profile)->Void
    let link:(Profile)->Void
    let remove:(Profile)->Void
    let settings:()->Void
    let close:(()->Void)?
    @State private var selected:UUID?
    @State private var add=false
    @State private var name=""
    @State private var group=""
    @State private var editing: Profile? = nil
    @State private var deleting: Profile? = nil
    @State private var rowFrames:[UUID:CGRect]=[:]
    @GestureState private var heldAccount: UUID?
    var body:some View {
        ZStack {
            Color(uiColor:UIColor(rgb:p.palette.surface)).ignoresSafeArea()
            VStack(alignment:.leading,spacing:18){
                HStack{Button(action:settings){Image(systemName:"gearshape").font(.title2).frame(width:44,height:44).modifier(Surface(opacity:p.opacity,color:p.palette.color))};Spacer();if let close {Button(action:close){Image(systemName:"xmark").frame(width:44,height:44)}}}
                Image(uiImage:UIImage(named:"AppIcon") ?? UIImage()).resizable().scaledToFit().frame(width:92,height:92).clipShape(RoundedRectangle(cornerRadius:20));Text("ناظم بلس").font(.largeTitle.bold());Text("اختر حساب المعلم").font(.title3.weight(.medium));Text("اضغط مرة للتحديد، ومرة أخرى للدخول. لكل حساب جلسة مستقلة.").font(.subheadline).foregroundStyle(.secondary)
                ScrollView {
                    VStack(spacing:8){
                        ForEach(p.profiles){a in
                            let highlighted = (heldAccount ?? selected) == a.id
                            HStack(spacing: 12) {
                                Image(systemName: "person.crop.circle.fill").font(.system(size: 34)).foregroundStyle(p.palette.color)
                                VStack(alignment: .leading) {
                                    Text(a.name).font(.headline).fixedSize(horizontal: false, vertical: true)
                                    if !a.group.isEmpty { Text(a.group).font(.caption).foregroundStyle(.secondary) }
                                }
                                Spacer()
                                Menu {
                                    Button("تعديل الاسم والحلقة", systemImage: "pencil") { editing = a; name = a.name; group = a.group }
                                    Button("نقل للأعلى", systemImage: "arrow.up") { move(a, by: -1) }
                                    Button("نقل للأسفل", systemImage: "arrow.down") { move(a, by: 1) }
                                    Button("حذف الحساب من الجهاز", systemImage: "trash", role: .destructive) { deleting = a }
                                } label: {
                                    Image(systemName: "ellipsis.circle").font(.title3).frame(width: 36, height: 44)
                                }.accessibilityLabel("إدارة الحساب")
                                if current?.id == a.id {
                                    Image(systemName: "checkmark.circle.fill")
                                        .foregroundStyle(p.palette.color)
                                        .accessibilityLabel("الحساب النشط")
                                } else {
                                    Image(systemName: "circle").foregroundStyle(p.palette.color).accessibilityHidden(true)
                                }
                            }
                            .padding(13)
                            .background {
                                if heldAccount == a.id { Color.clear.modifier(Surface(opacity: p.opacity, color: p.palette.color)) }
                            }
                            .background(highlighted ? p.palette.color.opacity(p.palette.dark ? 0.28 : 0.15) :
                                        Color(uiColor: UIColor(rgb: p.palette.dark ? "263546" : "FFFFFF")),
                                        in: RoundedRectangle(cornerRadius: 22))
                            .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(
                                highlighted ? p.palette.color : Color.gray.opacity(0.2), lineWidth: highlighted ? 2 : 1))
                            .contentShape(Rectangle())
                            .accessibilityAddTraits(selected == a.id ? .isSelected : [])
                            .background(GeometryReader{g in Color.clear.preference(key:RowPositions.self,value:[a.id:g.frame(in:.named("accounts"))])})
                            .onTapGesture {
                                guard heldAccount == nil else { return }
                                if selected == a.id { open(a) }
                                else { withAnimation(.spring(response: 0.28, dampingFraction: 0.78)) { selected = a.id } }
                            }
                        }
                    }.padding(3).coordinateSpace(name:"accounts").onPreferenceChange(RowPositions.self){rowFrames=$0}
                    .simultaneousGesture(LongPressGesture(minimumDuration: 0.3, maximumDistance: 12)
                        .sequenced(before: DragGesture(minimumDistance: 0, coordinateSpace: .named("accounts")))
                        .updating($heldAccount) { value, held, _ in
                            if case .second(true, let drag?) = value { held = account(at: drag.location) }
                        }
                        .onEnded { value in
                            if case .second(true, let drag?) = value, let id = account(at: drag.location) {
                                selected = id
                            }
                        })
                }
                Button{let a=Profile(name:"حساب جديد — تسجيل الدخول",group:"",linked:true);p.profiles.append(a);open(a)}label:{Label("إضافة معلم وحلقة",systemImage:"plus.circle.fill").font(.headline).frame(maxWidth:.infinity).padding(15)}.buttonStyle(.borderedProminent).clipShape(RoundedRectangle(cornerRadius:20))
                Text("جلسة مستقلة لكل معلم. عند انتهاء الجلسة استخدم التعبئة التلقائية الآمنة من الآيفون.").font(.caption).foregroundStyle(.secondary)
            }.padding(20).environment(\.layoutDirection,.rightToLeft)
        }.onAppear{selected=current?.id}
        .alert("حذف الحساب من هذا الجهاز؟",isPresented:Binding(get:{deleting != nil},set:{if !$0 {deleting=nil}})) {
            Button("حذف",role:.destructive){if let a=deleting {remove(a)};deleting=nil}
            Button("إلغاء",role:.cancel){deleting=nil}
        } message:{Text("هذا يحذف بطاقة المعلم وجلسة الجهاز فقط، ولا يحذف حساب الجمعية أو بياناته.")}
        .sheet(item:$editing,onDismiss:{editing=nil}){ a in
            NavigationStack{Form{Button("الربط التلقائي مع الموقع"){if let i=p.profiles.firstIndex(where:{$0.id==a.id}){p.profiles[i].linked=true};editing=nil;link(a)};TextField("اسم المعلم الكامل",text:$name);TextField("الحلقة الافتراضية",text:$group);Button("حفظ التعديل"){if let i=p.profiles.firstIndex(where:{$0.id==a.id}){p.profiles[i].name=name.trimmingCharacters(in:.whitespacesAndNewlines);p.profiles[i].group=group;p.profiles[i].linked=false};editing=nil}.disabled(name.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty)}.navigationTitle("تعديل المعلم").toolbar{ToolbarItem(placement:.cancellationAction){Button("إلغاء"){editing=nil}}}}.environment(\.layoutDirection,.rightToLeft)
        }
        .sheet(isPresented:$add){NavigationStack{Form{TextField("اسم المعلم الكامل",text:$name);TextField("الحلقة أو المجموعة (اختياري)",text:$group);Button("إضافة والدخول"){let a=Profile(name:name.trimmingCharacters(in:.whitespacesAndNewlines),group:group);p.profiles.append(a);name="";group="";add=false;open(a)}.disabled(name.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty)}.navigationTitle("إضافة حساب").toolbar{ToolbarItem(placement:.cancellationAction){Button("إلغاء"){add=false}}}}.environment(\.layoutDirection,.rightToLeft)}
    }

    private func account(at point: CGPoint) -> UUID? {
        rowFrames.first { $0.value.contains(point) }?.key
    }

    private func move(_ account: Profile, by step: Int) {
        guard let index = p.profiles.firstIndex(where: { $0.id == account.id }),
              p.profiles.indices.contains(index + step) else { return }
        p.profiles.swapAt(index, index + step)
    }
}
struct RowPositions:PreferenceKey { static var defaultValue:[UUID:CGRect]=[:];static func reduce(value:inout [UUID:CGRect],nextValue:()->[UUID:CGRect]){value.merge(nextValue(),uniquingKeysWith:{_,new in new})} }
struct SettingsScreen:View {
    @EnvironmentObject var p:Preferences
    @Environment(\.dismiss) var dismiss
    private var version: String {
        Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
    }
    var body:some View {
        NavigationStack {
            ZStack {
                LinearGradient(colors:[p.palette.color.opacity(0.18),Color(uiColor:UIColor(rgb:p.palette.surface)),Color(uiColor:UIColor(rgb:p.palette.surface))],startPoint:.topTrailing,endPoint:.bottomLeading).ignoresSafeArea()
                ScrollView(showsIndicators:false) {
                    VStack(alignment:.leading,spacing:16) {
                        VStack(alignment:.leading,spacing:6) {
                            Text("ناظم بلس").font(.caption.weight(.bold)).tracking(2).foregroundStyle(p.palette.color)
                            Text("الإعدادات").font(.largeTitle.bold())
                            Text("خصّص المظهر وطريقة العرض بما يناسبك.").font(.subheadline).foregroundStyle(.secondary)
                        }.frame(maxWidth:.infinity,alignment:.leading).padding(.top,8)

                        NavigationLink { DailyScreen() } label: {
                            settingsCard(title:"التنفيذ اليومي",subtitle:"تقرير الحلقات واستعادة الدخول",icon:"bell.badge") {
                                HStack {
                                    Label("التقرير وموعد التذكير",systemImage:"calendar.badge.clock")
                                    Spacer()
                                    Image(systemName:"chevron.forward")
                                }.foregroundStyle(p.palette.color)
                            }.contentShape(Rectangle())
                        }.buttonStyle(.plain)
                        settingsCard(title:"المظهر",subtitle:"اختر لوحة هادئة أو اتبع إعداد الجهاز.",icon:"circle.lefthalf.filled") {
                            Toggle("اتباع مظهر النظام",isOn:$p.followsSystem).tint(p.palette.color)
                            ForEach(Palette.all) { palette in
                                Button {
                                    withAnimation(.snappy(duration:0.28)) { p.theme=palette.id; p.followsSystem=false }
                                } label: {
                                    HStack(spacing:12) {
                                        Circle().fill(palette.color.gradient).frame(width:30,height:30).overlay(Circle().stroke(.white.opacity(0.65),lineWidth:1))
                                        Text(palette.name).foregroundStyle(.primary)
                                        Spacer()
                                        if !p.followsSystem && p.theme == palette.id { Image(systemName:"checkmark.circle.fill").foregroundStyle(palette.color) }
                                    }.contentShape(Rectangle()).padding(.vertical,4)
                                }.buttonStyle(.plain)
                            }
                        }

                        settingsCard(title:"عرض الموقع",subtitle:"اختر عرض الموقع المعتاد أو نسخة سطح المكتب.",icon:"rectangle.inset.filled") {
                            Toggle("تكبير وتصغير الصفحة بالأصابع",isOn:$p.pinchZoom).tint(p.palette.color)
                            Text("بعد التفعيل، باعد أو قرّب إصبعيك لتغيير حجم الصفحة.").font(.caption).foregroundStyle(.secondary)
                            Toggle("عرض نسخة سطح المكتب",isOn:$p.desktop).tint(p.palette.color)
                            if p.desktop {
                                HStack { Text("تكبير سطح المكتب"); Spacer(); Text("\(Int(p.desktopScale*100))٪").monospacedDigit().foregroundStyle(.secondary) }
                                Slider(value:$p.desktopScale,in:0.75...1.75).tint(p.palette.color)
                            }
                        }

                        settingsCard(title:"الزجاج والتنقل",subtitle:"عاين تأثير الزجاج واضبط وضوح لونه.",icon:"drop.halffull") {
                            HStack { Text("كثافة اللون"); Spacer(); Text("\(Int(p.opacity*100))٪").monospacedDigit().foregroundStyle(.secondary) }
                            Slider(value:$p.opacity,in:0...1).tint(p.palette.color)
                            HStack(spacing:10) {
                                Image(systemName:"sparkles").font(.title3)
                                VStack(alignment:.leading,spacing:2){Text("معاينة الزجاج").font(.subheadline.weight(.semibold));Text("يتغير التأثير حسب إصدار iOS").font(.caption).foregroundStyle(.secondary)}
                                Spacer()
                            }.padding(14).modifier(Surface(opacity:p.opacity,color:p.palette.color))
                        }

                        settingsCard(title:"الإدخال",subtitle:"خيارات القوائم والبحث.",icon:"hand.tap") {
                            Toggle("فتح القوائم دون لوحة مفاتيح",isOn:$p.keyboard).tint(p.palette.color)
                            Text("يمكنك استخدام زر البحث داخل القائمة عند الحاجة.").font(.caption).foregroundStyle(.secondary)
                        }

                        Button(role:.destructive){withAnimation(.snappy){p.reset()}}label:{Label("استعادة الإعدادات الافتراضية",systemImage:"arrow.counterclockwise").font(.subheadline.weight(.semibold)).frame(maxWidth:.infinity).padding(14)}
                            .modifier(Surface(opacity:p.opacity,color:.red))
                        Text("ناظم · إصدار \(version)").font(.caption).foregroundStyle(.secondary).frame(maxWidth:.infinity).padding(.bottom,20)
                    }.padding(.horizontal,18).padding(.bottom,12)
                }
            }
            .navigationTitle("الإعدادات")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement:.confirmationAction){Button("تم"){dismiss()}.fontWeight(.semibold)} }
        }.environment(\.layoutDirection,.rightToLeft)
    }

    @ViewBuilder private func settingsCard<Content:View>(title:String,subtitle:String,icon:String,@ViewBuilder content:()->Content)->some View {
        VStack(alignment:.leading,spacing:12) {
            HStack(spacing:10){Image(systemName:icon).font(.headline).foregroundStyle(p.palette.color).frame(width:34,height:34).background(p.palette.color.opacity(0.13),in:RoundedRectangle(cornerRadius:11));VStack(alignment:.leading,spacing:2){Text(title).font(.headline);Text(subtitle).font(.caption).foregroundStyle(.secondary)}}
            Divider().overlay(.white.opacity(0.18))
            content()
        }.padding(16).frame(maxWidth:.infinity,alignment:.leading).modifier(Surface(opacity:p.opacity,color:p.palette.color))
    }
}


