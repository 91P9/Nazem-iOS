// The site owns selection and writes. This layer presents its choices during an eligible touch.
import SwiftUI
import UIKit
import WebKit

@MainActor final class GlassTouchRelay: NSObject, WKScriptMessageHandler {
    private weak var host: NativeGlassHostView?
    private var screenActive = false

    func install(on controller: WKUserContentController) {
        controller.add(self, name: "nazemGlassTouch")
    }

    fileprivate func connect(_ view: NativeGlassHostView) {
        if host !== view { host?.detach() }
        host = view
        view.setScreenActive(screenActive)
    }

    fileprivate func disconnect(_ view: NativeGlassHostView) {
        if host === view { host = nil }
    }

    func cancelInteraction() {
        host?.cancelInteraction()
    }

    func setScreenActive(_ value: Bool) {
        screenActive = value
        host?.setScreenActive(value)
    }

    func refreshBridge() { host?.syncBridge() }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        let frame = message.frameInfo
        let origin = frame.securityOrigin
        guard frame.isMainFrame, origin.protocol == "https", origin.host == "nazem-plus.com",
              origin.port == 0 || origin.port == 443, let host, let web = host.webView,
              message.webView === web, host.isTrustedPage,
              let body = message.body as? [String: Any], let kind = body["kind"] as? String else { return }

        if kind == "reset" {
            host.resetCandidate()
            return
        }
        guard let token = body["token"] as? String, token.count <= 80 else { return }
        if kind == "activate" {
            host.activate(token: token)
            return
        }
        if kind == "released" {
            host.openingTouchReleased(token: token)
            return
        }
        if kind == "cancel" {
            host.cancelInteraction(for: token)
            return
        }
        guard kind == "candidate",
              let x = body["x"] as? Double, let y = body["y"] as? Double,
              let width = body["width"] as? Double, let height = body["height"] as? Double,
              width.isFinite, height.isFinite, width > 0, height > 0,
              (0...width).contains(x), (0...height).contains(y) else { return }
        // The keyboard may make the visual viewport shorter without scaling it.
        let scale = web.bounds.width / CGFloat(width)
        let position = CGPoint(x: CGFloat(x) * scale, y: CGFloat(y) * scale)
        host.receiveCandidate(token: token, position: position)
    }
}

struct NativeGlassSurface: UIViewRepresentable {
    let web: WKWebView
    let touchRelay: GlassTouchRelay
    var active = true
    var glassOpacity = 0.35
    var glassTint = UIColor.systemBlue

    func makeUIView(context: Context) -> NativeGlassHostView {
        let view = NativeGlassHostView()
        view.attach(web, relay: touchRelay)
        view.setActive(active)
        view.setGlassStyle(opacity: glassOpacity, tint: glassTint)
        return view
    }

    func updateUIView(_ view: NativeGlassHostView, context: Context) {
        if view.webView !== web { view.attach(web, relay: touchRelay) }
        view.setActive(active)
        view.setGlassStyle(opacity: glassOpacity, tint: glassTint)
    }

    static func dismantleUIView(_ view: NativeGlassHostView, coordinator: ()) {
        view.detach()
    }
}

@MainActor final class NativeGlassHostView: UIView, UIGestureRecognizerDelegate {
    private struct Candidate {
        let token: String
        let position: CGPoint
        let time: TimeInterval
    }

    private struct Choice {
        let id: Int
        let label: String
        let disabled: Bool
        let committed: Bool
    }

    private struct PickerLayout {
        let horizontal: Bool
        let reversed: Bool
        let rowHeight: CGFloat
        let itemWidth: CGFloat
        let viewportWidth: CGFloat
        var inset: CGFloat { horizontal ? 8 : 6 }
        var stride: CGFloat { horizontal ? itemWidth : rowHeight }

        func position(_ coordinate: CGFloat) -> Int {
            Int(floor((coordinate - inset) / stride))
        }

        func visualIndex(_ index: Int, count: Int) -> Int {
            reversed ? count - 1 - index : index
        }

        func frame(at visualIndex: Int) -> CGRect {
            CGRect(x: horizontal ? CGFloat(visualIndex) * itemWidth + inset : 6,
                   y: horizontal ? 6 : CGFloat(visualIndex) * rowHeight + inset,
                   width: horizontal ? itemWidth - 4 : viewportWidth - 12,
                   height: rowHeight - 3)
        }
    }

    @MainActor private final class ScrollTimer: NSObject {
        weak var host: NativeGlassHostView?

        init(host: NativeGlassHostView) {
            self.host = host
        }

        @objc func tick(_ link: CADisplayLink) {
            if let host { host.edgeTick(link) } else { link.invalidate() }
        }
    }

    weak var webView: WKWebView?
    private weak var touchRelay: GlassTouchRelay?
    private var press: UILongPressGestureRecognizer?
    private var tap: UITapGestureRecognizer?
    private var webConstraints: [NSLayoutConstraint] = []
    private var active = true
    private var screenActive = false
    private var glassOpacity = 0.35
    private var glassTint = UIColor.systemBlue
    private var candidate: Candidate?
    private var pendingActivationTap: String?
    private var token: String?
    private var panel: UIView?
    private var scroller: UIScrollView?
    private var lens: UIVisualEffectView?
    private var rows: [Int: UIView] = [:]
    private var options: [Choice] = []
    private var layout: PickerLayout?
    private var hovered: Int?
    private var presentationSize: CGSize?
    private var lastTouch = CGPoint.zero
    private var firstTouch = CGPoint.zero
    private var pressChoice: Int?
    private var hasDragged = false
    private var scrollClock: CADisplayLink?
    private var lastFrameTime: CFTimeInterval?
    private let feedback = UISelectionFeedbackGenerator()

    var isTrustedPage: Bool {
        guard let url = webView?.url else { return false }
        return url.scheme == "https" && url.host == "nazem-plus.com" && (url.port == nil || url.port == 443)
    }

    func attach(_ web: WKWebView, relay: GlassTouchRelay) {
        detach()
        relay.connect(self)
        touchRelay = relay
        webView = web
        addSubview(web)
        web.translatesAutoresizingMaskIntoConstraints = false
        webConstraints = [
            web.topAnchor.constraint(equalTo: topAnchor), web.bottomAnchor.constraint(equalTo: bottomAnchor),
            web.leadingAnchor.constraint(equalTo: leadingAnchor), web.trailingAnchor.constraint(equalTo: trailingAnchor)
        ]
        NSLayoutConstraint.activate(webConstraints)

        let recognizer = UILongPressGestureRecognizer(target: self, action: #selector(longPressed(_:)))
        recognizer.minimumPressDuration = 0.25
        recognizer.allowableMovement = 13
        recognizer.numberOfTouchesRequired = 1
        recognizer.cancelsTouchesInView = true
        recognizer.delaysTouchesBegan = false
        recognizer.delaysTouchesEnded = false
        recognizer.delegate = self
        addGestureRecognizer(recognizer)
        press = recognizer

        // A single tap opens the native glass picker instead of leaving the
        // original site popup visible. Long press still supports drag browsing.
        let tapRecognizer = UITapGestureRecognizer(target: self, action: #selector(tapped(_:)))
        tapRecognizer.cancelsTouchesInView = true
        tapRecognizer.delaysTouchesBegan = false
        tapRecognizer.delaysTouchesEnded = true
        tapRecognizer.delegate = self
        addGestureRecognizer(tapRecognizer)
        tap = tapRecognizer

        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(environmentChanged(_:)),
                           name: UIApplication.willResignActiveNotification, object: nil)
        center.addObserver(self, selector: #selector(environmentChanged(_:)),
                           name: UIAccessibility.voiceOverStatusDidChangeNotification, object: nil)
    }

    func detach() {
        cancelInteraction()
        active = false
        syncBridge()
        NotificationCenter.default.removeObserver(self)
        if let press { removeGestureRecognizer(press) }
        press = nil
        if let tap { removeGestureRecognizer(tap) }
        tap = nil
        NSLayoutConstraint.deactivate(webConstraints)
        webConstraints.removeAll()
        if webView?.superview === self { webView?.removeFromSuperview() }
        webView = nil
        touchRelay?.disconnect(self)
        touchRelay = nil
    }

    func setActive(_ enabled: Bool) {
        active = enabled
        if !enabled { cancelInteraction() }
        syncBridge()
    }

    func setScreenActive(_ enabled: Bool) {
        screenActive = enabled
        if !enabled { cancelInteraction() }
        syncBridge()
    }

    func syncBridge() {
        guard let web = webView, isTrustedPage else { return }
        let enabled = active && screenActive && window != nil && !UIAccessibility.isVoiceOverRunning
        web.evaluateJavaScript("window.__nazemNative?.setEnabled(\(enabled ? "true" : "false"))", completionHandler: nil)
    }

    func setGlassStyle(opacity: Double, tint: UIColor) {
        glassOpacity = min(1, max(0, opacity))
        glassTint = tint
    }

    override func didMoveToWindow() {
        super.didMoveToWindow()
        if window == nil { cancelInteraction() }
        syncBridge()
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        if let presentationSize, presentationSize != bounds.size { cancelInteraction() }
    }

    @objc private func environmentChanged(_ notification: Notification) {
        cancelInteraction()
        syncBridge()
    }

    func receiveCandidate(token: String, position: CGPoint) {
        guard active, screenActive, !UIAccessibility.isVoiceOverRunning, window != nil, self.token == nil else { return }
        candidate = Candidate(token: token, position: position, time: ProcessInfo.processInfo.systemUptime)
    }

    func resetCandidate() {
        candidate = nil
    }

    func activate(token: String) {
        guard active, screenActive, isTrustedPage, self.token == nil,
              let candidate, candidate.token == token else { return }
        self.token = token
        pendingActivationTap = token
        lastTouch = candidate.position
        firstTouch = candidate.position
        resetCandidate()
        invoke("begin", token: token) { [weak self] value in
            self?.receiveMenu(value, token: token, attempt: 0)
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.28) { [weak self] in
            guard self?.pendingActivationTap == token else { return }
            self?.pendingActivationTap = nil
        }
    }

    func openingTouchReleased(token: String) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.22) { [weak self] in
            guard self?.pendingActivationTap == token else { return }
            self?.pendingActivationTap = nil
        }
    }

    override func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
        if gestureRecognizer === tap {
            guard active, screenActive, !UIAccessibility.isVoiceOverRunning, isTrustedPage else { return false }
            if panel != nil { return true }
            guard token == nil, let candidate, let web = webView,
                  ProcessInfo.processInfo.systemUptime - candidate.time <= 0.8 else { return false }
            let pan = web.scrollView.panGestureRecognizer.state
            guard pan == .possible || pan == .failed else { return false }
            let point = gestureRecognizer.location(in: web)
            return hypot(point.x - candidate.position.x, point.y - candidate.position.y) <= 24
        }
        guard gestureRecognizer === press else { return super.gestureRecognizerShouldBegin(gestureRecognizer) }
        if panel != nil, token != nil {
            let point = gestureRecognizer.location(in: self)
            return panel?.frame.contains(point) == true
        }
        guard active, screenActive, !UIAccessibility.isVoiceOverRunning, isTrustedPage, token == nil,
              let candidate, let web = webView,
              ProcessInfo.processInfo.systemUptime - candidate.time <= 0.8 else { return false }
        let pan = web.scrollView.panGestureRecognizer.state
        guard pan == .possible || pan == .failed else { return false }
        let point = gestureRecognizer.location(in: web)
        return hypot(point.x - candidate.position.x, point.y - candidate.position.y) <= 24
    }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool {
        guard gestureRecognizer === press || gestureRecognizer === tap,
              let scrollView = webView?.scrollView else { return false }
        // WebKit's contact recognizer must not force a second press. Native
        // pan/pinch still win over a moving hold, and a tap cannot fire
        // alongside a recognized hold when the finger lifts.
        return other !== scrollView.panGestureRecognizer &&
            other !== scrollView.pinchGestureRecognizer &&
            !(other is UITapGestureRecognizer) &&
            !(other is UILongPressGestureRecognizer)
    }

    @objc private func tapped(_ recognizer: UITapGestureRecognizer) {
        guard isTrustedPage else { cancelInteraction(); return }
        let finger = recognizer.location(in: self)
        lastTouch = finger
        if panel != nil {
            if pendingActivationTap == token {
                pendingActivationTap = nil
                return
            }
            if let token, let index = index(at: finger), let web = webView {
                Self.invoke(on: web, "choose", token: token, choice: options[index].id) { [weak web] outcome in
                    if outcome as? Bool != true, let web { Self.invoke(on: web, "dismiss", token: token) }
                }
                clear(animated: true)
            } else {
                cancelInteraction(animated: true)
            }
            return
        }
        // WKWebView can cancel the DOM click when this recognizer claims the
        // tap. Start the glass interaction here as a native fallback, using
        // the candidate captured at touchstart/pointerdown.
        guard token == nil, let candidate,
              ProcessInfo.processInfo.systemUptime - candidate.time <= 0.8,
              hypot(finger.x - candidate.position.x, finger.y - candidate.position.y) <= 24 else { return }
        let openingToken = candidate.token
        activate(token: openingToken)
    }

    @objc private func longPressed(_ recognizer: UILongPressGestureRecognizer) {
        guard isTrustedPage else { cancelInteraction(); return }
        let finger = recognizer.location(in: self)
        let previousTouch = lastTouch
        lastTouch = finger
        switch recognizer.state {
        case .began:
            if panel != nil, token != nil {
                pendingActivationTap = nil
                firstTouch = finger
                hasDragged = false
                updateHovered(at: finger)
                return
            }
            guard let candidate else { return }
            token = candidate.token
            firstTouch = finger
            resetCandidate()
            invoke("begin", token: candidate.token) { [weak self] value in
                self?.receiveMenu(value, token: candidate.token, attempt: 0)
            }
        case .changed:
            if hypot(finger.x - firstTouch.x, finger.y - firstTouch.y) > 4 { hasDragged = true }
            // A held finger scrolls the presented list directly, matching the
            // account chooser gesture. Keep selection attached to the item now
            // under the finger while recycling only the visible rows.
            if hasDragged, let panel, let list = scroller, let layout {
                let previous = panel.convert(previousTouch, from: self)
                let current = panel.convert(finger, from: self)
                let inside = panel.bounds.insetBy(dx: 0, dy: 0)
                if inside.contains(previous), inside.contains(current), maxOffset(in: list) > 0 {
                    let delta = layout.horizontal ? previous.x - current.x : previous.y - current.y
                    let offset = layout.horizontal ? list.contentOffset.x : list.contentOffset.y
                    let next = max(0, min(maxOffset(in: list), offset + delta))
                    if layout.horizontal { list.contentOffset.x = next } else { list.contentOffset.y = next }
                    renderVisibleRows()
                }
            }
            updateHovered(at: finger)
            updateEdgeClock()
        case .ended:
            let movedOnRelease = hypot(finger.x - firstTouch.x, finger.y - firstTouch.y) > 4
            if let token, let index = index(at: finger),
               (hasDragged || movedOnRelease || index == pressChoice), let web = webView {
                Self.invoke(on: web, "choose", token: token, choice: options[index].id) { [weak web] outcome in
                    if outcome as? Bool != true, let web { Self.invoke(on: web, "dismiss", token: token) }
                }
                clear(animated: true)
            } else if panel == nil, token != nil {
                restoreOriginal()
            } else {
                cancelInteraction(animated: true)
            }
        case .failed, .cancelled:
            cancelInteraction()
        default:
            break
        }
    }

    private func invoke(_ operation: String, token: String, completion: ((Any?) -> Void)? = nil) {
        guard let web = webView else { completion?(nil); return }
        Self.invoke(on: web, operation, token: token, completion: completion)
    }

    private static func invoke(on web: WKWebView, _ operation: String, token: String,
                               choice: Int? = nil, completion: ((Any?) -> Void)? = nil) {
        var arguments: [String: Any] = ["operation": operation, "token": token]
        if let choice { arguments["choice"] = choice }
        web.callAsyncJavaScript(
            "return window.__nazemNative?.[operation]?.(token, typeof choice === 'undefined' ? null : choice) ?? null",
            arguments: arguments, in: nil, in: .page
        ) { result in completion?(try? result.get()) }
    }

    private func receiveMenu(_ value: Any?, token: String, attempt: Int) {
        guard self.token == token else { return }
        guard let info = value as? [String: Any] else { restoreOriginal(); return }
        if info["reason"] as? String == "await-menu", attempt < 14 {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.035) { [weak self] in
                guard let self, self.token == token else { return }
                self.invoke("scan", token: token) { [weak self] response in
                    self?.receiveMenu(response, token: token, attempt: attempt + 1)
                }
            }
            return
        }
        guard info["reason"] as? String == "ready", let items = info["items"] as? [[String: Any]] else {
            restoreOriginal()
            return
        }
        let choices = items.compactMap { item -> Choice? in
            guard let id = item["id"] as? Int, let label = item["label"] as? String else { return nil }
            return Choice(id: id, label: label, disabled: item["disabled"] as? Bool == true,
                          committed: item["committed"] as? Bool == true)
        }
        let available = bounds.inset(by: safeAreaInsets)
        guard choices.contains(where: { !$0.disabled }), available.width > 120, available.height > 150 else {
            restoreOriginal()
            return
        }
        // Hide a popup only after the bridge can prove ownership, then show
        // the native panel. This avoids showing both versions at once.
        invoke("present", token: token) { [weak self] outcome in
            guard let self, self.token == token else { return }
            guard outcome as? Bool == true else { self.restoreOriginal(); return }
            self.show(choices, horizontal: info["axis"] as? String == "horizontal",
                      rtl: info["rtl"] as? Bool == true, initial: info["initial"] as? Int)
            if self.panel == nil { self.restoreOriginal() }
        }
    }

    private func show(_ items: [Choice], horizontal: Bool, rtl: Bool, initial: Int?) {
        let available = bounds.inset(by: safeAreaInsets)
        guard available.width > 120, available.height > 150 else { return }
        let itemWidth = horizontal ? 148.0 : min(available.width - 44, 312)
        let width = min(available.width - 20, horizontal ? available.width - 24 : itemWidth + 12)
        let scaledFont = UIFontMetrics(forTextStyle: .body).scaledFont(for: .systemFont(ofSize: 15, weight: .semibold))
        let rowHeight = max(horizontal ? 62 : 50, scaledFont.lineHeight * 2 + 10)
        let sizing = PickerLayout(horizontal: horizontal, reversed: horizontal && rtl, rowHeight: rowHeight,
                                  itemWidth: itemWidth, viewportWidth: width)
        let height = horizontal ? rowHeight + 16 :
            min(CGFloat(items.count) * rowHeight + 12, min(available.height * 0.61, 430))
        let below = lastTouch.y + 22
        let anchor = initial ?? -1
        let hasAnchor = items.indices.contains(anchor)
        let anchorFrame = hasAnchor ? sizing.frame(at: sizing.visualIndex(anchor, count: items.count)) : .zero
        let desiredX = lastTouch.x - (horizontal && hasAnchor ? min(width / 2, anchorFrame.midX) : width / 2)
        let x = max(available.minX + 10, min(available.maxX - width - 10, desiredX))
        let y: CGFloat
        if horizontal || hasAnchor {
            y = max(available.minY + 12, min(available.maxY - height - 12, lastTouch.y - height / 2))
        } else {
            y = below + height < available.maxY - 12 ? below : max(available.minY + 12, lastTouch.y - height - 16)
        }
        let background = UIView(frame: CGRect(x: x, y: y, width: width, height: height))
        background.layer.cornerRadius = 25
        background.clipsToBounds = true
        background.isUserInteractionEnabled = false
        background.accessibilityElementsHidden = true
        background.layer.borderWidth = 0.75
        background.layer.borderColor = UIColor.label.withAlphaComponent(0.16 + glassOpacity * 0.10).cgColor

        let content: UIView
        if #available(iOS 26.0, *) {
            let container = UIVisualEffectView(effect: UIGlassContainerEffect())
            container.frame = background.bounds
            background.addSubview(container)
            let glass = UIGlassEffect()
            glass.isInteractive = true
            glass.tintColor = glassTint.withAlphaComponent(0.08 + glassOpacity * 0.32)
            let surface = UIVisualEffectView(effect: glass)
            surface.frame = container.bounds
            container.contentView.addSubview(surface)
            content = container.contentView
        } else {
            let material = UIVisualEffectView(effect: UIBlurEffect(style: .systemChromeMaterial))
            material.frame = background.bounds
            material.backgroundColor = glassTint.withAlphaComponent(0.04 + glassOpacity * 0.12)
            background.addSubview(material)
            content = material.contentView
        }

        let list = UIScrollView(frame: content.bounds)
        list.contentInsetAdjustmentBehavior = .never
        list.isUserInteractionEnabled = false
        list.showsHorizontalScrollIndicator = false
        list.showsVerticalScrollIndicator = false
        list.clipsToBounds = true
        list.contentSize = CGSize(width: horizontal ? CGFloat(items.count) * itemWidth + 16 : width,
                                  height: horizontal ? height : CGFloat(items.count) * rowHeight + 12)
        content.addSubview(list)

        let selection: UIVisualEffectView
        if #available(iOS 26.0, *) {
            let effect = UIGlassEffect()
            effect.isInteractive = true
            effect.tintColor = glassTint.withAlphaComponent(0.12 + glassOpacity * 0.34)
            selection = UIVisualEffectView(effect: effect)
        } else {
            selection = UIVisualEffectView(effect: UIBlurEffect(style: .systemThinMaterial))
            selection.backgroundColor = glassTint.withAlphaComponent(0.10 + glassOpacity * 0.18)
        }
        selection.layer.cornerRadius = 17
        selection.clipsToBounds = true
        selection.layer.borderWidth = 1
        selection.layer.borderColor = UIColor.label.withAlphaComponent(0.3).cgColor
        selection.alpha = 0
        list.addSubview(selection)

        options = items
        layout = sizing
        presentationSize = bounds.size
        panel = background
        scroller = list
        lens = selection
        pressChoice = hasAnchor ? anchor : nil
        if hasAnchor {
            if horizontal { list.contentOffset.x = max(0, min(maxOffset(in: list), anchorFrame.midX - (lastTouch.x - x))) }
            else { list.contentOffset.y = max(0, min(maxOffset(in: list), anchorFrame.midY - (lastTouch.y - y))) }
        } else if sizing.reversed {
            list.contentOffset.x = maxOffset(in: list)
        }
        renderVisibleRows()
        addSubview(background)
        feedback.prepare()
        updateHovered(at: lastTouch)
        updateEdgeClock()
        if !UIAccessibility.isReduceMotionEnabled {
            background.alpha = 0
            background.transform = CGAffineTransform(scaleX: 0.97, y: 0.97)
            UIView.animate(withDuration: 0.16, delay: 0, options: [.curveEaseOut, .allowUserInteraction]) {
                background.alpha = 1
                background.transform = .identity
            }
        }
    }

    private func renderVisibleRows() {
        guard let list = scroller, let layout else { return }
        let offset = layout.horizontal ? list.contentOffset.x : list.contentOffset.y
        let length = layout.horizontal ? list.bounds.width : list.bounds.height
        let first = max(0, layout.position(offset) - 1)
        let end = min(options.count, layout.position(offset + length) + 2)
        guard first < end else { return }
        for index in Array(rows.keys) where index < first || index >= end {
            rows.removeValue(forKey: index)?.removeFromSuperview()
        }
        for index in first..<end where rows[index] == nil {
            let item = options[layout.visualIndex(index, count: options.count)]
            let row = UIView(frame: layout.frame(at: index))
            let label = UILabel(frame: CGRect(x: 27, y: 0, width: row.bounds.width - 36, height: row.bounds.height))
            label.text = item.label
            label.font = UIFontMetrics(forTextStyle: .body).scaledFont(for: .systemFont(ofSize: 15, weight: .semibold))
            label.textAlignment = .natural
            label.textColor = .label
            label.numberOfLines = 2
            label.alpha = item.disabled ? 0.48 : 1
            row.addSubview(label)
            if item.committed {
                let check = UIImageView(image: UIImage(systemName: "checkmark"))
                check.tintColor = .label
                check.contentMode = .scaleAspectFit
                check.frame = CGRect(x: 6, y: (row.bounds.height - 16) / 2, width: 16, height: 16)
                row.addSubview(check)
            }
            list.addSubview(row)
            rows[index] = row
        }
    }

    private func maxOffset(in list: UIScrollView) -> CGFloat {
        layout?.horizontal == true ?
            max(0, list.contentSize.width - list.bounds.width) : max(0, list.contentSize.height - list.bounds.height)
    }

    private func edgeVelocity() -> CGFloat {
        guard hasDragged, let panel, let list = scroller, let layout, maxOffset(in: list) > 0 else { return 0 }
        let local = panel.convert(lastTouch, from: self)
        guard panel.bounds.contains(local) else { return 0 }
        let position = layout.horizontal ? local.x : local.y
        let length = layout.horizontal ? panel.bounds.width : panel.bounds.height
        let offset = layout.horizontal ? list.contentOffset.x : list.contentOffset.y
        let edge = min(CGFloat(40), length / 4)
        let speed: CGFloat = 420
        if position < edge && offset > 0 { return -(1 - position / edge) * speed }
        if position > length - edge && offset < maxOffset(in: list) { return (1 - (length - position) / edge) * speed }
        return 0
    }

    private func updateEdgeClock() {
        if edgeVelocity() == 0 {
            scrollClock?.invalidate()
            scrollClock = nil
            lastFrameTime = nil
        } else if scrollClock == nil {
            let target = ScrollTimer(host: self)
            let link = CADisplayLink(target: target, selector: #selector(ScrollTimer.tick(_:)))
            link.add(to: .main, forMode: .common)
            scrollClock = link
        }
    }

    private func edgeTick(_ link: CADisplayLink) {
        guard let list = scroller, let layout else { updateEdgeClock(); return }
        let elapsed = min(0.05, max(0, link.targetTimestamp - (lastFrameTime ?? link.timestamp)))
        lastFrameTime = link.targetTimestamp
        let shift = edgeVelocity() * CGFloat(elapsed)
        let offset = layout.horizontal ? list.contentOffset.x : list.contentOffset.y
        let next = max(0, min(maxOffset(in: list), offset + shift))
        if layout.horizontal { list.contentOffset.x = next } else { list.contentOffset.y = next }
        renderVisibleRows()
        updateHovered(at: lastTouch)
        updateEdgeClock()
    }

    private func index(at finger: CGPoint, strict: Bool = true) -> Int? {
        guard let panel, let list = scroller, let layout else { return nil }
        let local = panel.convert(finger, from: self)
        guard panel.bounds.contains(local) else { return nil }
        let point = CGPoint(x: local.x + list.contentOffset.x, y: local.y + list.contentOffset.y)
        let visual = layout.position(layout.horizontal ? point.x : point.y)
        guard options.indices.contains(visual) else { return nil }
        if strict && !layout.frame(at: visual).contains(point) { return nil }
        let index = layout.visualIndex(visual, count: options.count)
        return options[index].disabled ? nil : index
    }

    private func updateHovered(at finger: CGPoint) {
        let hit = index(at: finger, strict: false)
        let index = hasDragged || hit == pressChoice ? hit : nil
        guard index != hovered else { return }
        hovered = index
        guard let index, let lens, let layout else { lens?.alpha = 0; return }
        feedback.selectionChanged()
        let frame = layout.frame(at: layout.visualIndex(index, count: options.count)).insetBy(dx: 1, dy: 1)
        UIView.animate(withDuration: UIAccessibility.isReduceMotionEnabled ? 0 : 0.075, delay: 0,
                       options: [.beginFromCurrentState, .allowUserInteraction, .curveLinear]) {
            lens.frame = frame
            lens.alpha = 1
        }
    }

    func cancelInteraction(for pendingToken: String? = nil, animated: Bool = false) {
        if let pendingToken, pendingToken != token { return }
        if let token { invoke("dismiss", token: token) }
        clear(animated: animated)
    }

    private func restoreOriginal() {
        if let token { invoke("fallback", token: token) }
        clear(animated: false)
    }

    private func clear(animated: Bool) {
        resetCandidate()
        token = nil
        pendingActivationTap = nil
        scrollClock?.invalidate()
        scrollClock = nil
        lastFrameTime = nil
        let previous = panel
        panel = nil
        presentationSize = nil
        scroller = nil
        lens = nil
        rows.removeAll()
        options.removeAll()
        hovered = nil
        pressChoice = nil
        hasDragged = false
        layout = nil
        guard let previous else { return }
        if animated && !UIAccessibility.isReduceMotionEnabled {
            UIView.animate(withDuration: 0.12, delay: 0, options: [.curveEaseIn, .allowUserInteraction]) {
                previous.alpha = 0
            } completion: { _ in previous.removeFromSuperview() }
        } else {
            previous.removeFromSuperview()
        }
    }
}
