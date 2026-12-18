import SwiftUI
import WebKit
import BackgroundTasks
import UserNotifications
import Security

private typealias Row = DailyReport.Row
private let defaults = UserDefaults.standard
private let taskName = "com.nazemviewer.qa32.daily"
private let alerts = UNUserNotificationCenter.current()
private func dayKey(_ now: Date = Date()) -> String {
    let f=DateFormatter()
    f.locale=Locale(identifier:"en_US_POSIX")
    f.timeZone=TimeZone(identifier:"Asia/Riyadh")
    f.dateFormat="yyyy-MM-dd"
    return f.string(from:now)
}

private enum Vault {
    static func query(_ id:String)->Row {
        [kSecClass as String:kSecClassGenericPassword,kSecAttrService as String:"nazem.daily.login",kSecAttrAccount as String:id]
    }
    static func remove(_ id:String){SecItemDelete(query(id) as CFDictionary)}
    static func read(_ id:String)->[String:String]? {
        var q=query(id), value:CFTypeRef?
        q[kSecReturnData as String]=true
        guard SecItemCopyMatching(q as CFDictionary,&value)==errSecSuccess,let data=value as? Data else{return nil}
        return try? JSONDecoder().decode([String:String].self,from:data)
    }
    static func save(_ id:String,_ login:[String:String])->Bool {
        guard let data=try? JSONEncoder().encode(login) else{return false}
        let q=query(id)
        let payload:Row=[kSecValueData as String:data,kSecAttrAccessible as String:kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly]
        let code=SecItemUpdate(q as CFDictionary,payload as CFDictionary)
        if code == errSecItemNotFound {return SecItemAdd(q.merging(payload){_,v in v} as CFDictionary,nil)==errSecSuccess}
        return code==errSecSuccess
    }
}

private final class NoRedirect:NSObject,URLSessionTaskDelegate {
    func urlSession(_ session:URLSession,task:URLSessionTask,willPerformHTTPRedirection response:HTTPURLResponse,newRequest request:URLRequest,completionHandler:@escaping (URLRequest?)->Void){completionHandler(nil)}
}
@MainActor private final class DailyAPI {
    let store:WKHTTPCookieStore
    let client:URLSession
    let base=URL(string:"https://api.nazem-plus.com/api/")!
    let jar:HTTPCookieStorage
    init(_ id:UUID){
        store=WKWebsiteDataStore(forIdentifier:id).httpCookieStore
        let config=URLSessionConfiguration.ephemeral
        config.requestCachePolicy = .reloadIgnoringLocalCacheData
        config.timeoutIntervalForRequest=10
        config.timeoutIntervalForResource=16
        jar=config.httpCookieStorage!
        client=URLSession(configuration:config,delegate:NoRedirect(),delegateQueue:nil)
    }
    func start() async {
        for cookie in await store.allCookies() where ["nazem-plus.com",".nazem-plus.com","api.nazem-plus.com"].contains(cookie.domain) {jar.setCookie(cookie)}
    }
    func send(_ path:String,login:[String:String]?=nil) async throws -> Row {
        try Task.checkCancellation()
        guard let url=URL(string:path,relativeTo:base)?.absoluteURL,url.host==base.host,url.scheme=="https" else{throw CheckError.invalid}
        var r=URLRequest(url:url)
        r.setValue("https://nazem-plus.com",forHTTPHeaderField:"Origin")
        r.setValue("https://nazem-plus.com/",forHTTPHeaderField:"Referer")
        r.setValue("XMLHttpRequest",forHTTPHeaderField:"X-Requested-With")
        r.setValue("application/json",forHTTPHeaderField:"Accept")
        if let login {
            guard path=="login",let token=jar.cookies(for:url)?.first(where:{$0.name=="XSRF-TOKEN"})?.value.removingPercentEncoding else{throw CheckError.session}
            r.httpMethod="POST"
            r.setValue(token,forHTTPHeaderField:"X-XSRF-TOKEN")
            r.setValue("application/json",forHTTPHeaderField:"Content-Type")
            var payload:Row=login;payload["remember"]=true
            r.httpBody=try JSONSerialization.data(withJSONObject:payload)
        }
        let (data,response)=try await client.data(for:r)
        guard let http=response as? HTTPURLResponse else{throw CheckError.invalid}
        if [401,419].contains(http.statusCode) || (login != nil && http.statusCode==422){throw CheckError.session}
        guard (200...299).contains(http.statusCode) else{throw CheckError.http(http.statusCode)}
        if path=="csrf-cookie" || path=="login"{return [:]}
        guard let obj=try JSONSerialization.jsonObject(with:data) as? Row else{throw CheckError.invalid}
        return obj
    }
    func user() async throws -> String {
        let obj=try await send("user")
        let u=obj["user"] as? Row ?? obj
        guard let id=u["id"] ?? u["user_id"] ?? u["employee_id"], !(id is NSNull) else{throw CheckError.invalid}
        return String(describing:id)
    }
    func login(_ credentials:[String:String],expected:String) async throws {
        _=try await send("csrf-cookie")
        _=try await send("login",login:credentials)
        guard try await user()==expected else{throw CheckError.session}
    }
    func rows(_ path:String) async throws -> [Row] {
        let obj=try await send(path)
        return try DailyReport.readRows(obj)
    }
    func roster() async throws -> [ReportCircle] {
        var circles=[ReportCircle]()
        for company in try await rows("companies/select") {
            let title=try DailyReport.text(company["name"])
            guard let raw=company["id"],let id=Int(String(describing:raw)),id>0 else{throw CheckError.invalid}
            for item in try await rows("companies/\(id)/classes/select") {
                circles.append(ReportCircle(company:title,name:try DailyReport.text(item["name"]),students:[]))
            }
        }
        guard !circles.isEmpty else{throw CheckError.invalid}
        return circles
    }
}

@MainActor final class Daily:ObservableObject {
    static let shared=Daily()
    @Published var split=defaults.bool(forKey:"daily.split"){
        didSet{defaults.set(split,forKey:"daily.split");cancelTrial()}
    }
    func cancelTrial(){
        alerts.removePendingNotificationRequests(withIdentifiers:["daily.preview"]+(0..<48).map{"daily.preview."+String($0)})
    }
    @Published var includeNames=defaults.bool(forKey:"daily.names") {
        didSet {
            defaults.set(includeNames,forKey:"daily.names")
            if !includeNames {cancelTrial();alerts.removeAllDeliveredNotifications()}
        }
    }
    @Published var show=false
    @Published var previewReport:DailyReport?
    @Published var previewNote=""
    @Published var verifiedAt:Date?
    @Published var sessionNote=""
    var masked:String {
        guard let u=Vault.read(active)?["username"],u.count>5 else{return "••••••"}
        return String(u.prefix(2))+"••••"+String(u.suffix(3))
    }
    func resetPreview(){
        previewReport=nil;previewNote="";verifiedAt=nil;sessionNote=""
        cancelTrial()
    }
    @Published var report:DailyReport?
    @Published var note=""
    @Published var busy=false
    @Published var active=defaults.string(forKey:"daily.active") ?? ""
    @Published var identity=defaults.string(forKey:"daily.identity") ?? ""
    @Published var safety=defaults.object(forKey:"daily.safety") as? Bool ?? true {
        didSet{defaults.set(safety,forKey:"daily.safety");planBackups()}
    }
    @Published private(set) var automationLog=""
    @Published var enabled=defaults.bool(forKey:"daily.enabled")
    @Published var minute=defaults.object(forKey:"daily.minute") as? Int ?? 1200
    @Published var days=defaults.object(forKey:"daily.days") as? [Int] ?? Array(1...7)
    @Published var saved=false
    private var generation=UUID()
    private var restoring=false
    private var lastRecovery=Date.distantPast
    private var lastAttempt=Date.distantPast
    private var failures=0
    private var timer:Timer?
    private var key:String {active+"."+identity}
    private var calendar:Calendar {
        var c=Calendar(identifier:.gregorian)
        c.timeZone=TimeZone(identifier:"Asia/Riyadh")!
        return c
    }
    init(){
        saved = !identity.isEmpty && Vault.read(active)?["uid"]==identity
        automationLog=defaults.string(forKey:"daily.automation."+key) ?? ""
        // Preserve a completed appointment when upgrading from build 55.
        if !identity.isEmpty,defaults.string(forKey:"daily.sent."+key)==dayKey(),done.isEmpty {
            defaults.set(slot.recording([]),forKey:ledger)
        }
    }
    private var revision=UUID()
    private var lease:UIBackgroundTaskIdentifier = .invalid
    @Published private(set) var nextCheck:Date?
    @Published private(set) var warning=""
    private var ledger:String {"daily.slots."+key}
    private var done:[String] {defaults.stringArray(forKey:ledger) ?? []}
    private var slot:ReminderSlot {
        let now=Date()
        return ReminderSlot(day:dayKey(now),minute:minute,start:calendar.startOfDay(for:now))
    }
    private func finishLease(){
        if lease != .invalid {
            let old=lease
            lease = .invalid
            UIApplication.shared.endBackgroundTask(old)
        }
    }
    func phaseChanged(_ phase:ScenePhase){
        if phase == .active {
            finishLease()
            Task { await self.tick(); self.armTimer() }
        } else if phase == .background,enabled,!identity.isEmpty,lease == .invalid,
                  due || (nextCheck.map{(0...15).contains($0.timeIntervalSinceNow)} ?? false) {
            lease=UIApplication.shared.beginBackgroundTask(withName:"Nazem report"){[weak self] in
                Task { @MainActor in self?.finishLease() }
            }
            Task {await self.tick()}
        }
    }
    private func armTimer(){
        timer?.invalidate()
        guard let next=nextDate() else{nextCheck=nil;return}
        nextCheck=next
        let t=Timer(fire:next,interval:0,repeats:false){[weak self] _ in
            Task { @MainActor in
                guard let self else{return}
                await self.tick()
                self.armTimer()
            }
        }
        timer=t
        RunLoop.main.add(t,forMode:.common)
    }
    func select(_ id:UUID,uid:String=""){
        if active==id.uuidString && (uid.isEmpty || uid==identity){return}
        if active==id.uuidString && !identity.isEmpty { Vault.remove(active) }
        generation=UUID();busy=false;restoring=false
        active=id.uuidString;identity=uid.isEmpty ? (Vault.read(active)?["uid"] ?? "") : uid
        defaults.set(active,forKey:"daily.active");defaults.set(identity,forKey:"daily.identity")
        saved = !identity.isEmpty && Vault.read(active)?["uid"]==identity
        automationLog=defaults.string(forKey:"daily.automation."+key) ?? ""
        report=nil;resetPreview();note="";lastRecovery = .distantPast;lastAttempt = .distantPast;failures=0
        alerts.removeAllDeliveredNotifications()
        schedule()
    }
    func forget(_ id:UUID) {
        for k in defaults.dictionaryRepresentation().keys where k.hasPrefix("teacher."+id.uuidString+"."){defaults.removeObject(forKey:k)}
        Vault.remove(id.uuidString)
        guard active==id.uuidString else{return}
        automationLog="";identity="";saved=false;report=nil;resetPreview();generation=UUID();busy=false;restoring=false
        defaults.removeObject(forKey:"daily.identity")
        alerts.removeAllDeliveredNotifications()
        schedule()
    }
    func configure(){
        revision=UUID()
        defaults.set(enabled,forKey:"daily.enabled")
        defaults.set(minute,forKey:"daily.minute")
        defaults.set(days,forKey:"daily.days")
        failures=0;lastAttempt = .distantPast
        schedule()
    }
    private func nextDate()->Date? {
        guard enabled,!identity.isEmpty,!days.isEmpty else{return nil}
        let now=Date()
        if due && (failures<3 || dayKey(lastAttempt) != dayKey()) {
            return max(now.addingTimeInterval(busy || restoring ? 2 : 0.2),lastAttempt.addingTimeInterval(12))
        }
        for offset in 0...7 {
            let target=slot.target.addingTimeInterval(Double(offset*86400))
            if target>now && days.contains(calendar.component(.weekday,from:target)){return target}
        }
        return nil
    }
    func schedule(){
        armTimer()
        BGTaskScheduler.shared.cancel(taskRequestWithIdentifier:taskName)
        warning=""
        planBackups()
        guard let target=nextCheck else{return}
        let request=BGAppRefreshTaskRequest(identifier:taskName)
        request.earliestBeginDate=target
        do {try BGTaskScheduler.shared.submit(request)}
        catch {warning="تعذرت جدولة الفحص بالخلفية. تحقق من تحديث التطبيقات في الخلفية."}
        if UIApplication.shared.backgroundRefreshStatus != .available {
            warning="تحديث الخلفية غير متاح حاليًا. راجع إعدادات الآيفون ونمط الطاقة المنخفضة."
        }
    }
    private var due:Bool {
        let now=Date()
        return slot.due(now,done:done,allowed:enabled && !identity.isEmpty && days.contains(calendar.component(.weekday,from:now)))
    }
    func tick() async {
        if let old=report,old.date != dayKey() {report=nil;note="";alerts.removeAllDeliveredNotifications()}
        if dayKey(lastAttempt) != dayKey(){failures=0}
        guard due,!busy,!restoring,failures<3,Date().timeIntervalSince(lastAttempt)>=11.9 else{return}
        lastAttempt=Date()
        defer{finishLease()}
        await check(automatic:true)
    }
    private func notify(_ title:String,_ body:String) async throws {
        let content=UNMutableNotificationContent()
        content.title=title;content.body=body;content.sound = .default
        let id="daily."+active+"."+dayKey()+(title.contains("تجربة") ? ".test" : "")
        let token=generation
        try await alerts.add(UNNotificationRequest(identifier:id,content:content,trigger:nil))
        if generation != token {alerts.removeDeliveredNotifications(withIdentifiers:[id]);throw CancellationError()}
    }
    func authorize() async {
        enabled=(try? await alerts.requestAuthorization(options:[.alert,.sound]))==true
        if !enabled {note="فعّل إشعارات ناظم من إعدادات الآيفون."}
        configure()
    }
    func test() async {
        do {try await notify("تجربة تذكير ناظم","هذا إشعار تجريبي فقط.")}
        catch {note="تعذر إرسال التجربة."}
    }
    func save(_ name:String,_ password:String) async {
        guard !busy,!identity.isEmpty,let id=UUID(uuidString:active) else{return}
        let token=generation
        busy=true
        defer{if generation==token{busy=false}}
        let api=DailyAPI(id)
        defer{api.client.invalidateAndCancel()}
        let creds=["username":name,"password":password]
        do {
            try await api.login(creds,expected:identity)
            guard token==generation else{return}
            guard Vault.save(active,creds.merging(["uid":identity]){_,v in v}) else{throw CheckError.invalid}
            saved=true;verifiedAt=Date();sessionNote="تم التحقق وحفظ بيانات هذا الحساب على الجهاز."
            defaults.removeObject(forKey:"daily.block."+key)
        }catch{if token==generation{sessionNote="تعذر التحقق من بيانات الحساب أو حفظها. تأكد أنها للحساب المفتوح."}}
    }
    func clear(){
        Vault.remove(active);saved=false;resetPreview();generation=UUID();busy=false;restoring=false;sessionNote="تم حذف بيانات الاستعادة."
    }
    private func session(_ api:DailyAPI,_ token:UUID) async throws {
        await api.start()
        guard generation==token else{throw CancellationError()}
        let expected=identity
        let uid:String
        do {uid=try await api.user()}
        catch CheckError.session {
            guard generation==token,!defaults.bool(forKey:"daily.block."+key),var credentials=Vault.read(active),
                  credentials.removeValue(forKey:"uid")==expected else{throw CheckError.session}
            do {try await api.login(credentials,expected:expected)}
            catch CheckError.session {
                if generation==token{defaults.set(true,forKey:"daily.block."+key)}
                throw CheckError.session
            }
            uid=expected
        }
        guard generation==token else{throw CancellationError()}
        guard uid==expected else{throw CheckError.session}
        verifiedAt=Date();sessionNote=""
        for cookie in api.jar.cookies(for:api.base) ?? [] {
            guard generation==token else{throw CancellationError()}
            await api.store.setCookie(cookie)
        }
    }
    func restore(_ id:UUID,web:WKWebView) async {
        guard active==id.uuidString,!identity.isEmpty,!busy,!restoring,Date().timeIntervalSince(lastRecovery)>300 else{return}
        let token=generation
        lastRecovery=Date();restoring=true
        defer{if token==generation{restoring=false}}
        let api=DailyAPI(id)
        defer{api.client.invalidateAndCancel()}
        do {
            try await session(api,token)
            guard generation==token,web.url?.host=="nazem-plus.com" else{return}
            _=try await web.callAsyncJavaScript("""
            if(location.origin!=='https://nazem-plus.com'||!/^\\/login\\/?$/.test(location.pathname))return false;
            const vm=document.querySelector('#app')?.__vue__;
            if(!vm?.$store||document.querySelector('input[type=password]')?.value)return false;
            await vm.$store.dispatch('auth/setCurrentUser');
            vm.$store.commit('auth/SET_LOGGED_IN_STATUS',true);
            await vm.$router.replace('/');return true;
            """,arguments:[:],in:nil,contentWorld:.page)
        }catch{if generation==token{note="تعذرت استعادة الجلسة. افتح الحساب للتحقق من الدخول."}}
    }
    func check(automatic:Bool=false) async {
        guard !busy,!restoring,!identity.isEmpty,let id=UUID(uuidString:active) else{return}
        let day=dayKey(), token=generation
        let appointment=slot, version=revision
        let shouldSend=due
        var stage="التحقق من الحساب"
        busy=true;report=nil;note="جارٍ التحقق من تقرير اليوم…"
        defer{if generation==token{busy=false;schedule()}}
        let api=DailyAPI(id)
        defer{api.client.invalidateAndCancel()}
        do {
            try await session(api,token)
            guard token==generation else{return}
            stage="جلب تقرير اليوم"
            let list=try await api.rows("activity-remain-students")
            guard token==generation else{return}
            try Task.checkCancellation()
            guard token==generation,day==dayKey() else{return}
            stage="قراءة المتبقين"
            let current=try DailyReport(day:day,rows:list,roster:nil)
            report=current
            note="آخر فحص "+current.checked.formatted(date:.omitted,time:.standard)
            if current.count==0 {note="لم يُرجع الموقع طلابًا متبقين اليوم."}
            if shouldSend && version==revision && due {
                stage="إرسال الإشعار"
                if current.count>0 {
                    try await deliver(current,id:"daily."+active+"."+appointment.stamp,trial:false,trigger:nil)
                }
                guard token==generation,version==revision else{return}
                defaults.set(appointment.recording(done),forKey:ledger)
                cancelBackup(appointment)
            }
            if UIApplication.shared.applicationState == .active && !Task.isCancelled {
                let roster=try? await api.roster()
                guard token==generation,day==dayKey() else{return}
                report=(try? DailyReport.verified(day:day,rows:list,roster:roster)) ?? current
                if report?.completeList != true {note+=" · تعذرت مطابقة قائمة الحلقات المكتملة."}
            }
            failures=0
        }catch{
            guard generation==token,!Task.isCancelled else{return}
            note=diagnostic(error,stage)
            if stage=="التحقق من الحساب" {sessionNote=note}
            if case CheckError.session=error {note="تحقق من تسجيل الدخول للحساب النشط."}
            if automatic && version==revision && due {
                failures+=1
                if failures==3 && !safety {try? await notify("تعذر التحقق من التنفيذ اليومي",note)}
            }
        }
    }
}

final class AlertDelegate:NSObject,UIApplicationDelegate,UNUserNotificationCenterDelegate {
    func application(_ application:UIApplication,didFinishLaunchingWithOptions launchOptions:[UIApplication.LaunchOptionsKey:Any]?=nil)->Bool {
        alerts.delegate=self
        return true
    }
    nonisolated func userNotificationCenter(_ center:UNUserNotificationCenter,willPresent notification:UNNotification,withCompletionHandler completionHandler:@escaping (UNNotificationPresentationOptions)->Void){
        completionHandler([.banner,.list,.sound])
    }
    nonisolated func userNotificationCenter(_ center:UNUserNotificationCenter,didReceive response:UNNotificationResponse,withCompletionHandler completionHandler:@escaping ()->Void){
        Task { @MainActor in
            Daily.shared.show=true
            completionHandler()
        }
    }
}
struct DailyScreen:View {
    @ObservedObject var d=Daily.shared


    @State private var copied=""
    private func copy(_ text:String,_ id:String){
        UIPasteboard.general.setItems([["public.utf8-plain-text":text]],options:[.localOnly:true,.expirationDate:Date().addingTimeInterval(300)])
        copied=id
    }
    var body:some View {
        Form {
            Section {
                NavigationLink {ReminderOptions(d:d) } label:{Label("التذكير والإشعارات",systemImage:"bell.badge")}
                if !d.identity.isEmpty {
                    NavigationLink {Form{TrialSection(d:d)}.navigationTitle("اختبار التقرير")} label:{Label("تجربة بتاريخ محدد",systemImage:"calendar")}
                    NavigationLink {Form{RecoverySection(d:d)}.navigationTitle("الدخول")} label:{Label(d.saved ? "الدخول · محفوظ" : "استعادة الدخول",systemImage:"lock.shield")}
                }
            }
            Section("تقرير اليوم"){
                if d.identity.isEmpty {Text("افتح حسابك وسجّل الدخول أولًا.")}
                else {
                    Button {Task{await d.check()}} label:{Label("تحديث التقرير",systemImage:"arrow.clockwise")}.disabled(d.busy)
                }
                if d.busy {ProgressView()}
                if !d.note.isEmpty {Text(d.note).font(.footnote)}
                if let r=d.report,r.date==dayKey(){
                    Text("إجمالي المتبقي · \(r.count)").bold()
                    if let company=r.sharedCompany {Text(company).foregroundStyle(.secondary)}
                    if r.count>0 {
                        NavigationLink {TeacherList(report:r,scope:d.active+"."+d.identity)} label:{Label("المعلمون المتأخرون",systemImage:"person.2")}
                        Button(copied=="all" ? "تم النسخ" : "نسخ جميع الرسائل"){
                            copy(r.circles.filter{!$0.students.isEmpty}.map(\.message).joined(separator:"\n\n"),"all")
                        }
                    }
                }
            }
            if let r=d.report,r.date==dayKey(){
                ForEach(r.pending){ c in
                    Section {CircleRow(circle:c,scope:d.active+"."+d.identity,common:r.sharedCompany != nil).id(d.active+d.identity+c.id)}
                }
                if r.circles.contains(where:{$0.students.isEmpty}){
                    Section("الحلقات المكتملة"){
                        ForEach(r.circles.filter{$0.students.isEmpty}){ c in
                            Label(r.sharedCompany==nil ? c.title : c.name,systemImage:"checkmark.circle.fill").foregroundStyle(.green)
                        }
                    }
                }
            }
        }.navigationTitle("التنفيذ اليومي").navigationBarTitleDisplayMode(.inline)
        .onChange(of:d.identity){_,_ in copied=""}
        .onChange(of:d.report?.checked){_,_ in copied=""}
        .task {if !d.identity.isEmpty && d.report==nil {await d.check()}}
    }
}

extension Daily {
    private func diagnostic(_ error:Error,_ stage:String)->String {
        let message:String
        switch error {
        case CheckError.session:message="تحقق من تسجيل دخول الحساب النشط."
        case CheckError.http(let code):message="رد الموقع برمز HTTP "+String(code)
        case CheckError.incomplete:message="وصل جزء من البيانات فقط."
        case CheckError.rejected:message="لم يؤكد الموقع نجاح الطلب."
        case CheckError.wrongDay:message="تعذر مطابقة تاريخ التقرير."
        case CheckError.duplicate:message="تكرر معرّف طالب في الحلقة."
        case let e as URLError:message="خطأ اتصال ("+String(e.errorCode)+")."
        default:message="صيغة البيانات غير متوقعة."
        }
        return stage+" — "+message
    }
    func testConnection() async {
        guard !busy,!restoring,let id=UUID(uuidString:active) else{return}
        let token=generation
        busy=true;sessionNote="جارٍ اختبار الاتصال…"
        defer{if generation==token{busy=false}}
        let api=DailyAPI(id)
        defer{api.client.invalidateAndCancel()}
        do {
            try await session(api,token)
            if token==generation {sessionNote="تم التحقق من جلسة الحساب المفتوح."}
        } catch {if token==generation{sessionNote=diagnostic(error,"اختبار الاتصال")}}
    }
    func preview(_ date:Date,at when:Date?,send:Bool) async {
        guard !busy,!restoring,!identity.isEmpty,let id=UUID(uuidString:active) else{return}
        let day=dayKey(date),token=generation
        guard day<=dayKey() else{return}
        busy=true;previewReport=nil;previewNote="جارٍ جلب التقرير…"
        defer{if generation==token{busy=false}}
        let api=DailyAPI(id)
        defer{api.client.invalidateAndCancel()}
        var stage="التحقق من الحساب"
        do {
            try await session(api,token)
            guard generation==token else{return}
            stage="تقرير "+day
            let rows=try await api.rows("activity-remain-students?date="+day)
            guard generation==token else{return}
            guard !rows.isEmpty else{previewNote="لم يرجع الموقع متبقين لهذا التاريخ. لم يُرسل إشعار.";return}
            guard day==dayKey() || rows.allSatisfy({($0["date"] as? String)?.isEmpty==false}) else{throw CheckError.wrongDay}
            let result=try DailyReport(day:day,rows:rows,roster:nil)
            previewReport=result
            previewNote="المتبقون حسب الموقع في "+day
            guard send else{return}
            stage="إرسال التجربة"
            guard try await alerts.requestAuthorization(options:[.alert,.sound]) else{previewNote="فعّل إشعارات ناظم من إعدادات الآيفون.";return}
            guard token==generation else{return}
            var trigger:UNNotificationTrigger?
            if let when {
                guard when.timeIntervalSinceNow>1 else{previewNote="اختر وقتًا لاحقًا.";return}
                trigger=UNTimeIntervalNotificationTrigger(timeInterval:when.timeIntervalSinceNow,repeats:false)
            }
            let requestID=when==nil ? "daily.preview.now" : "daily.preview"
            if when != nil {cancelTrial()}
            try await deliver(result,id:requestID,trial:true,trigger:trigger)
            previewNote=when.map{"جُدولت تجربة واحدة في "+$0.formatted(date:.abbreviated,time:.shortened)} ?? "تم إرسال تجربة "+day
        } catch {if generation==token{previewNote=diagnostic(error,stage)}}
    }
}

private struct RecoverySection:View {
    @ObservedObject var d:Daily
    @State private var editing=false
    @State private var confirm=false
    @State private var name=""
    @State private var password=""
    var body:some View {
        Section("استعادة الدخول تلقائيًا"){
            if d.saved {
                Label("بيانات الدخول محفوظة",systemImage:"checkmark.shield.fill").foregroundStyle(.green).font(.headline)
                LabeledContent("اسم المستخدم",value:d.masked)
                LabeledContent("كلمة المرور",value:"••••••••")
            }
            if let last=d.verifiedAt {
                LabeledContent("آخر تحقق ناجح",value:last.formatted(date:.abbreviated,time:.shortened))
            }
            if !d.sessionNote.isEmpty {Text(d.sessionNote).font(.footnote)}
            Button("اختبار الاتصال"){Task{await d.testConnection()}}.disabled(d.busy)
            if d.saved {
                Button(editing ? "إلغاء التعديل" : "تعديل البيانات"){editing.toggle();password="";name=""}
                Button("حذف بيانات الاستعادة",role:.destructive){confirm=true}
                    .confirmationDialog("حذف بيانات الاستعادة من هذا الجهاز؟",isPresented:$confirm,titleVisibility:.visible){
                        Button("حذف",role:.destructive){d.clear();editing=false;password="";name=""}
                    }
            }
            if !d.saved || editing {
                Text("اختياري. تُحفظ بيانات الاستعادة في سلسلة مفاتيح هذا الجهاز بعد التحقق منها.").font(.footnote)
                TextField("اسم المستخدم",text:$name).textInputAutocapitalization(.never).autocorrectionDisabled().textContentType(.username)
                SecureField("كلمة المرور",text:$password).textContentType(.password)
                Button("تحقق واحفظ"){
                    Task {
                        await d.save(name,password)
                        password=""
                        if d.saved && d.sessionNote.hasPrefix("تم التحقق"){editing=false;name=""}
                    }
                }.disabled(name.isEmpty || password.isEmpty || d.busy)
            }
        }.disabled(d.busy)
        .onChange(of:d.active){_,_ in password="";name="";editing=false}
    }
}

private struct TrialSection:View {
    @ObservedObject var d:Daily
    @State private var date=Date()
    @State private var when=Date().addingTimeInterval(180)
    @State private var schedule=false
    var body:some View {
        Section("اختبار تقرير بتاريخ محدد"){
            DatePicker("تاريخ التقرير",selection:$date,in:...Date(),displayedComponents:.date)
                .environment(\.timeZone,TimeZone(identifier:"Asia/Riyadh")!)
                .onChange(of:date){_,_ in d.previewReport=nil;d.previewNote=""}
            Button("عرض التقرير"){Task{await d.preview(date,at:nil,send:false)}}
            Toggle("تحديد موعد للتجربة",isOn:$schedule)
            if schedule {
                DatePicker("موعد الإرسال",selection:$when)
            }
            Button {
                Task{await d.preview(date,at:schedule ? when : nil,send:true)}
            } label:{
                Label(schedule ? "جدولة تجربة واحدة" : "إرسال التقرير الآن",systemImage:"paperplane")
            }
            Text("تُقرأ البيانات الآن. الجدولة تختبر وصول الإشعار مرة واحدة وتستبدل التجربة السابقة، ولا تغيّر التذكير اليومي.").font(.footnote).foregroundStyle(.secondary)
            if !d.previewNote.isEmpty {Text(d.previewNote).font(.footnote)}
            if let r=d.previewReport {
                Text("المتبقي "+String(r.count)+" · عدد الحلقات "+String(r.circles.count)).bold()
                if let company=r.sharedCompany {Text(company).foregroundStyle(.secondary)}
                ForEach(r.circles){item in
                    HistoricalRow(circle:item,common:r.sharedCompany != nil).id(r.date+item.id)
                }
            }
            Button("إلغاء التجربة المجدولة",role:.destructive){
                d.cancelTrial()
                d.previewNote="لا توجد تجربة مجدولة."
            }
        }.disabled(d.busy)
    }
}

private struct CircleRow:View {
    let circle:ReportCircle
    let scope:String
    let common:Bool
    @State private var expanded=false
    @State private var editing=false
    @State private var draft=""
    @State private var number=""
    @State private var copied=false
    @State private var failed=false
    @State private var sendAfter=false
    @State private var confirmed=false
    private var storage:String {"teacher."+scope+"."+circle.id}
    private func copy(){
        UIPasteboard.general.setItems([["public.utf8-plain-text":circle.message]],options:[.localOnly:true,.expirationDate:Date().addingTimeInterval(300)])
        copied=true
    }
    private func launch(){
        guard let url=circle.whatsapp(number) else{failed=true;return}
        UIApplication.shared.open(url,options:[:]){ok in failed = !ok}
    }
    private func edit(_ send:Bool){
        confirmed=false;sendAfter=send;draft=number.isEmpty ? "" : "+"+number;editing=true
    }
    var body:some View {
        VStack(alignment:.leading,spacing:10){
            HStack {
                Image(systemName:circle.students.isEmpty ? "checkmark.circle.fill" : "clock.fill")
                    .foregroundStyle(circle.students.isEmpty ? Color.green : Color.orange)
                Text(common ? circle.name : circle.title).font(.headline)
                Spacer()
                Text(circle.students.isEmpty ? "مكتملة" : "متبقي "+String(circle.students.count))
                    .font(.caption.bold()).padding(.horizontal,9).padding(.vertical,5).background(.quaternary,in:Capsule())
            }
            if !circle.students.isEmpty {
                Text(circle.students.prefix(expanded ? circle.students.count : 3).joined(separator:"\n")).font(.subheadline).lineSpacing(5)
                if circle.students.count>3 {
                    Button(expanded ? "إخفاء البقية" : "عرض البقية (\(circle.students.count-3))"){
                        withAnimation(.easeInOut(duration:0.2)){expanded.toggle()}
                    }.font(.subheadline)
                }
                Divider()
                HStack(spacing:14){
                    Button {if number.isEmpty{edit(true)}else{launch()}} label:{
                        Label("إرسال للمعلم",systemImage:"message.fill").font(.subheadline.bold())
                    }.tint(.green)
                    Spacer()
                    Button {copy()} label:{Label(copied ? "تم النسخ" : "نسخ",systemImage:copied ? "checkmark" : "doc.on.doc")}.font(.subheadline)
                    Menu {
                        Button(number.isEmpty ? "إضافة رقم المعلم" : "تعديل الرقم +"+number){edit(false)}
                        if !number.isEmpty {
                            Button("إزالة الرقم",role:.destructive){defaults.removeObject(forKey:storage);number=""}
                        }
                    } label:{Image(systemName:"ellipsis.circle").font(.title3)}.accessibilityLabel("رقم المعلم")
                }
                if !number.isEmpty {Text("واتساب · +"+number).font(.caption).foregroundStyle(.secondary)}
            }
        }.buttonStyle(.borderless).padding(.vertical,5)
        .onAppear{number=defaults.string(forKey:storage) ?? ""}
        .sheet(isPresented:$editing,onDismiss:{if confirmed && sendAfter{sendAfter=false;launch()}}){
            NavigationStack {
                Form {
                    Section(circle.title){
                        TextField("05xxxxxxxx",text:$draft).keyboardType(.phonePad).environment(\.layoutDirection,.leftToRight)
                        Text("رقم سعودي أو رقم دولي مع رمز البلد. يُحفظ على جهازك لهذه الحلقة والحساب فقط. راجع المستلم في واتساب قبل الإرسال.").font(.footnote)
                    }
                    Button(sendAfter ? "حفظ وفتح واتساب" : "حفظ الرقم"){
                        guard let value=ReportCircle.phone(draft) else{return}
                        defaults.set(value,forKey:storage);number=value;confirmed=true;editing=false
                    }.disabled(ReportCircle.phone(draft)==nil)
                }.navigationTitle("رقم المعلم").navigationBarTitleDisplayMode(.inline)
                .toolbar{ToolbarItem(placement:.cancellationAction){Button("إلغاء"){sendAfter=false;editing=false}}}
            }.presentationDetents([.medium,.large]).interactiveDismissDisabled()
        }
        .alert("تعذر فتح واتساب",isPresented:$failed){
            Button("نسخ الرسالة"){copy()}
            Button("إغلاق",role:.cancel){}
        } message:{Text("تحقق من تثبيت واتساب. يمكنك نسخ الرسالة كاملة.")}
    }
}

private struct TeacherList:View {
    let report:DailyReport
    let scope:String
    @State private var done=Set<String>()
    @State private var failed=false
    var drafts:[TeacherDraft] {
        TeacherDraft.list(report){defaults.string(forKey:"teacher."+scope+"."+$0.id)}
    }
    var body:some View {
        List {
            Section {
                Text("راجعت \(done.count) من \(drafts.count) · تُجمع حلقات الرقم الواحد في رسالة خاصة واحدة.").font(.subheadline)
                Text("بعد الإرسال في واتساب، اضغط الدائرة لتسجيل المتابعة. تُصفّر العلامات عند مغادرة هذه القائمة.").font(.footnote).foregroundStyle(.secondary)
            }
            ForEach(drafts){draft in
                HStack {
                    Button {
                        if !done.insert(draft.id).inserted {done.remove(draft.id)}
                    } label:{Image(systemName:done.contains(draft.id) ? "checkmark.circle.fill" : "circle").font(.title2)}.accessibilityLabel("تحديد المتابعة")
                    VStack(alignment:.leading){
                        Text(draft.groups.map(\.name).joined(separator:"، ")).bold()
                        Text("+"+draft.id).font(.caption).foregroundStyle(.secondary)
                    }
                    Spacer()
                    Button("واتساب"){
                        guard let url=draft.groups.first?.whatsapp(draft.id,text:draft.message) else{return}
                        UIApplication.shared.open(url,options:[:]){ok in failed = !ok}
                    }.tint(.green)
                }.buttonStyle(.borderless)
            }
            Section("حلقات تحتاج رقم المعلم"){
                ForEach(report.pending.filter{defaults.string(forKey:"teacher."+scope+"."+$0.id)==nil}){c in
                    Text(c.title)
                }
                Text("أضف الرقم من زر إرسال للمعلم في بطاقة الحلقة.").font(.footnote)
            }
        }.navigationTitle("المعلمون المتأخرون").navigationBarTitleDisplayMode(.inline)
        .alert("تعذر فتح واتساب",isPresented:$failed){Button("إغلاق",role:.cancel){}}
    }
}

extension Daily {
    private func deliver(_ r:DailyReport,id:String,trial:Bool,trigger:UNNotificationTrigger?) async throws {
        let token=generation
        let title=(trial ? "تجربة "+r.date : "متبقي التنفيذ اليومي")+" · "+String(r.count)
        let summary=UNMutableNotificationContent()
        let deliveryVersion=revision
        summary.title=title+(r.sharedCompany.map{" · "+$0} ?? "")
        summary.body=r.compact
        summary.sound = .default
        summary.threadIdentifier=id
        let groups=r.pending
        if includeNames,let first=groups.first,(!split || groups.count==1){
            summary.body=(groups.count==1 ? first.name : "من "+first.name)+" · "+first.previewNames+"\n"+r.compact
        }
        var ids=[String]()
        do {
            if includeNames && split && groups.count>1 {
                for (i,c) in groups.prefix(48).enumerated(){
                    guard generation==token,trial || deliveryVersion==revision,includeNames,split else{throw CancellationError()}
                    let detail=UNMutableNotificationContent()
                    detail.title=(trial ? "تجربة · " : "")+(r.sharedCompany==nil ? c.title : c.name)+" · "+String(c.students.count)
                    detail.body=c.previewNames
                    detail.threadIdentifier=id
                    detail.interruptionLevel = .passive
                    let key=id+"."+String(i)
                    ids.append(key)
                    try await alerts.add(UNNotificationRequest(identifier:key,content:detail,trigger:trigger))
                }
            }
            guard generation==token,trial || deliveryVersion==revision else{throw CancellationError()}
            ids.append(id)
            try await alerts.add(UNNotificationRequest(identifier:id,content:summary,trigger:trigger))
            guard generation==token,trial || deliveryVersion==revision else{throw CancellationError()}
        }catch{
            alerts.removePendingNotificationRequests(withIdentifiers:ids)
            alerts.removeDeliveredNotifications(withIdentifiers:ids)
            throw error
        }
    }
}

private struct ReminderOptions:View {
    @ObservedObject var d:Daily
    var body:some View {Form {
            Section("التذكير اليومي"){
                Toggle("إرسال التذكير",isOn:Binding(get:{d.enabled},set:{on in
                    if on{Task{await d.authorize()}}else{d.enabled=false;d.configure()}
                }))
                if d.enabled {
                    DatePicker("بتوقيت الرياض",selection:Binding(get:{Date(timeIntervalSince1970:Double(d.minute*60))},set:{value in
                        let t=Int(value.timeIntervalSince1970/60)
                        d.minute=(t%1440+1440)%1440;d.configure()
                    }),displayedComponents:.hourAndMinute).environment(\.timeZone,TimeZone(secondsFromGMT:0)!)
                    if let next=d.nextCheck {
                        Text("الفحص القادم · "+next.formatted(date:.abbreviated,time:.shortened)).font(.footnote)
                    }
                    if !d.warning.isEmpty {Text(d.warning).font(.footnote).foregroundStyle(.orange)}
                    DisclosureGroup("أيام التذكير (\(d.days.count))"){
                        ForEach(1...7,id:\.self){i in
                            Toggle(["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][i-1],isOn:Binding(get:{d.days.contains(i)},set:{on in
                                if on {d.days.append(i)}else if d.days.count>1 {d.days.removeAll{$0==i}}
                                d.configure()
                            }))
                        }
                    }
                    Toggle("تنبيه احتياطي بعد دقيقة",isOn:$d.safety)
                    Text("إذا لم يتأكد الفحص، يصلك طلب فتح التقرير بدون أسماء. يُجدول لأسبوعين ويتجدد مع تشغيل ناظم أو الفحص.").font(.footnote).foregroundStyle(.secondary)
                    DisclosureGroup("الفحص والجوال مقفل"){
                        Text("من تطبيق الاختصارات اختر الأتمتة ثم وقت محدد من اليوم. اختر نفس وقت ناظم، يوميًا، وتشغيل فورًا. أضف إجراء فحص متبقي ناظم واحفظه. حدّث وقت الأتمتة إذا غيّرت الموعد.").font(.subheadline)
                        Text(d.automationLog.isEmpty ? "لم تُسجّل محاولة من الاختصارات بعد." : d.automationLog).font(.footnote)
                    }
                    Toggle("معاينة أسماء الطلاب",isOn:$d.includeNames)
                    if d.includeNames {
                        Toggle("إشعار صامت لكل حلقة مع الملخص",isOn:$d.split)
                        Text("يعرض الملخص عينة من الحلقة الأولى، أو اختر إشعارات منفصلة لأول ٤٨ حلقة لعرض ثلاثة أسماء لكل حلقة. افتح التقرير لبقية الأسماء.").font(.footnote)
                    }
                    Text("قد تظهر الأسماء على شاشة القفل حسب إعدادات المعاينة. افتح التقرير لعرض القوائم الطويلة.").font(.footnote).foregroundStyle(.secondary)
                    Button("تجربة الإشعار"){Task{await d.test()}}
                }
                Text("لآخر حساب مفتوح فقط. قد يؤخر الآيفون فحص الخلفية. عند اكتمال جميع الحلقات لا يُرسل تذكير.").font(.footnote).foregroundStyle(.secondary)
            }
    }.navigationTitle("التذكير اليومي")}
}

private struct HistoricalRow:View {
    let circle:ReportCircle
    let common:Bool
    @State private var expanded=false
    var body:some View {
        VStack(alignment:.leading,spacing:8){
            Text(common ? circle.name+" · "+String(circle.students.count) : circle.line).font(.headline)
            Text(circle.students.prefix(expanded ? circle.students.count : 3).joined(separator:"\n")).font(.subheadline).lineSpacing(4)
            if circle.students.count>3 {
                Button(expanded ? "إخفاء البقية" : "عرض البقية (\(circle.students.count-3))"){expanded.toggle()}.buttonStyle(.borderless)
            }
        }
    }
}

extension Daily {
    private func backupID(_ date:Date)->String {
        "nazem.safety."+String(Int(date.timeIntervalSince1970))
    }
    private func planBackups(){
        let now=Date()
        let dates=enabled && safety && !identity.isEmpty ?
            slot.backupDates(now:now,days:days,done:done,calendar:calendar) : []
        let ids=dates.map{backupID($0)}
        let old=defaults.stringArray(forKey:"daily.safety.ids") ?? []
        let removed=old.filter{!ids.contains($0)}
        if !removed.isEmpty {alerts.removePendingNotificationRequests(withIdentifiers:removed)}
        defaults.set(ids,forKey:"daily.safety.ids")
        for date in dates {
            var parts=calendar.dateComponents([.year,.month,.day,.hour,.minute,.second],from:date)
            parts.timeZone=calendar.timeZone
            parts.calendar=calendar
            let content=UNMutableNotificationContent()
            content.title="ناظم · تحقق من التنفيذ اليومي"
            content.body="لم يتأكد فحص الموعد بعد. اضغط لقراءة التقرير الحالي."
            content.sound = .default
            let request=UNNotificationRequest(identifier:backupID(date),content:content,
                trigger:UNCalendarNotificationTrigger(dateMatching:parts,repeats:false))
            alerts.add(request,withCompletionHandler:{error in
                if error != nil {Task { @MainActor in Daily.shared.warning="تعذرت جدولة التنبيه الاحتياطي. تحقق من الإذن بالإشعارات." }}
            })
        }
    }
    private func cancelBackup(_ appointment:ReminderSlot){
        let ids=[backupID(appointment.target.addingTimeInterval(60))]
        alerts.removePendingNotificationRequests(withIdentifiers:ids)
        alerts.removeDeliveredNotifications(withIdentifiers:ids)
    }
    func runAutomation() async {
        guard enabled,!identity.isEmpty else{return}
        let stamp=slot.stamp,account=key
        func record(_ state:String){
            guard key==account else{return}
            automationLog=Date().formatted(date:.abbreviated,time:.standard)+" · "+state
            defaults.set(automationLog,forKey:"daily.automation."+account)
        }
        guard due else{record(done.contains(stamp) ? "سبق فحص هذا الموعد" : "خارج موعد التذكير");return}
        record("بدأ الفحص")
        for _ in 0..<3 {
            guard !Task.isCancelled,account==key,stamp==slot.stamp,due else{break}
            if !busy && !restoring {await check(automatic:true)}
            if done.contains(stamp){break}
            do {try await Task.sleep(nanoseconds:1_000_000_000)} catch{return}
        }
        if done.contains(stamp){record("تم فحص الموعد")}
        else {record("لم يكتمل الفحص")}
    }
}
