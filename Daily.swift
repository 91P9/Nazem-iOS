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
        if [401,419,422].contains(http.statusCode){throw CheckError.session}
        guard (200...299).contains(http.statusCode) else{throw CheckError.unavailable}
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
        guard obj["status"] as? Bool == true,let list=obj["data"] as? [Row],(obj["last_page"] as? Int ?? 1)==1,(obj["total"] as? Int ?? list.count)==list.count else{throw CheckError.invalid}
        return list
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
    @Published var includeNames=defaults.bool(forKey:"daily.names") {
        didSet {
            defaults.set(includeNames,forKey:"daily.names")
            if !includeNames {alerts.removeAllDeliveredNotifications()}
        }
    }
    @Published var show=false
    @Published var report:DailyReport?
    @Published var note=""
    @Published var busy=false
    @Published var active=defaults.string(forKey:"daily.active") ?? ""
    @Published var identity=defaults.string(forKey:"daily.identity") ?? ""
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
        timer=Timer.scheduledTimer(withTimeInterval:15,repeats:true){ _ in
            Task { @MainActor in
                if UIApplication.shared.applicationState == .active {await Daily.shared.tick()}
            }
        }
    }
    func select(_ id:UUID,uid:String=""){
        if active==id.uuidString && (uid.isEmpty || uid==identity){return}
        if active==id.uuidString && !identity.isEmpty { Vault.remove(active) }
        generation=UUID();busy=false;restoring=false
        active=id.uuidString;identity=uid.isEmpty ? (Vault.read(active)?["uid"] ?? "") : uid
        defaults.set(active,forKey:"daily.active");defaults.set(identity,forKey:"daily.identity")
        saved = !identity.isEmpty && Vault.read(active)?["uid"]==identity
        report=nil;note="";lastRecovery = .distantPast;lastAttempt = .distantPast;failures=0
        alerts.removeAllDeliveredNotifications()
        schedule()
    }
    func forget(_ id:UUID) {
        Vault.remove(id.uuidString)
        guard active==id.uuidString else{return}
        identity="";saved=false;report=nil;generation=UUID();busy=false;restoring=false
        defaults.removeObject(forKey:"daily.identity")
        alerts.removeAllDeliveredNotifications()
        schedule()
    }
    func configure(){
        defaults.set(enabled,forKey:"daily.enabled")
        defaults.set(minute,forKey:"daily.minute")
        defaults.set(days,forKey:"daily.days")
        failures=0;lastAttempt = .distantPast
        schedule()
    }
    func schedule(){
        BGTaskScheduler.shared.cancel(taskRequestWithIdentifier:taskName)
        guard enabled,!identity.isEmpty,!days.isEmpty else{return}
        let request=BGAppRefreshTaskRequest(identifier:taskName)
        let now=Date()
        for offset in 0...7 {
            let target=calendar.startOfDay(for:now).addingTimeInterval(Double(offset*86400+minute*60))
            if !days.contains(calendar.component(.weekday,from:target)){continue}
            if target>now {request.earliestBeginDate=target;break}
            if offset==0 && due && failures<3 {request.earliestBeginDate=now.addingTimeInterval(90);break}
        }
        do {try BGTaskScheduler.shared.submit(request)}
        catch {note="تعذرت جدولة الفحص بالخلفية. تحقق من تحديث التطبيقات في الخلفية."}
    }
    private var due:Bool {
        let now=Date()
        let elapsed=now.timeIntervalSince(calendar.startOfDay(for:now))-Double(minute*60)
        return enabled && !identity.isEmpty && days.contains(calendar.component(.weekday,from:now)) &&
            elapsed>=0 && elapsed<10800 && defaults.string(forKey:"daily.sent."+key) != dayKey()
    }
    func tick() async {
        if let old=report,old.date != dayKey() {report=nil;note="";alerts.removeAllDeliveredNotifications()}
        if dayKey(lastAttempt) != dayKey(){failures=0}
        guard due,!busy,failures<3,Date().timeIntervalSince(lastAttempt)>60 else{return}
        lastAttempt=Date()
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
            saved=true;note="تم التحقق وحفظ بيانات هذا الحساب على الجهاز."
            defaults.removeObject(forKey:"daily.block."+key)
        }catch{if token==generation{note="تعذر التحقق من بيانات الحساب أو حفظها. تأكد أنها للحساب المفتوح."}}
    }
    func clear(){
        Vault.remove(active);saved=false;generation=UUID();busy=false;restoring=false;note="تم حذف بيانات الاستعادة."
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
        guard uid==expected else{throw CheckError.session}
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
        busy=true;report=nil;note="جارٍ التحقق من تقرير اليوم…"
        defer{if generation==token{busy=false;schedule()}}
        let api=DailyAPI(id)
        defer{api.client.invalidateAndCancel()}
        do {
            try await session(api,token)
            guard token==generation else{return}
            let roster=try? await api.roster()
            let list=try await api.rows("activity-remain-students?date="+day)
            try Task.checkCancellation()
            guard token==generation,day==dayKey() else{return}
            let result=try DailyReport(day:day,rows:list,roster:roster)
            report=result
            note=result.completeList ? "آخر فحص " + result.checked.formatted(date:.omitted,time:.shortened) : "قائمة الحلقات غير متاحة. يظهر المتبقي المؤكد فقط."
            if due {
                if result.count>0 {
                    let detail=includeNames ? result.expanded : result.body
                    try await notify("المتبقي من التنفيذ اليومي · \(result.count)",detail)
                } else {alerts.removeAllDeliveredNotifications()}
                guard token==generation else{return}
                defaults.set(day,forKey:"daily.sent."+key)
            }
            failures=0
        }catch{
            guard generation==token,!Task.isCancelled else{return}
            note="تعذر التحقق من تقرير اليوم. لم يُسجّل اكتمال الحلقات."
            if case CheckError.session=error {note="تحقق من تسجيل الدخول للحساب النشط."}
            if automatic && due {
                failures+=1
                if failures==3 {try? await notify("تعذر التحقق من التنفيذ اليومي",note)}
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
    @State private var name=""
    @State private var password=""
    @State private var copied=""
    private func copy(_ text:String,_ id:String){
        UIPasteboard.general.setItems([["public.utf8-plain-text":text]],options:[.localOnly:true,.expirationDate:Date().addingTimeInterval(300)])
        copied=id
    }
    var body:some View {
        Form {
            Section("التذكير اليومي"){
                Toggle("إرسال التذكير",isOn:Binding(get:{d.enabled},set:{on in
                    if on{Task{await d.authorize()}}else{d.enabled=false;d.configure()}
                }))
                if d.enabled {
                    DatePicker("بتوقيت الرياض",selection:Binding(get:{Date(timeIntervalSince1970:Double(d.minute*60))},set:{value in
                        let t=Int(value.timeIntervalSince1970/60)
                        d.minute=(t%1440+1440)%1440;d.configure()
                    }),displayedComponents:.hourAndMinute).environment(\.timeZone,TimeZone(secondsFromGMT:0)!)
                    DisclosureGroup("أيام التذكير (\(d.days.count))"){
                        ForEach(1...7,id:\.self){i in
                            Toggle(["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][i-1],isOn:Binding(get:{d.days.contains(i)},set:{on in
                                if on {d.days.append(i)}else if d.days.count>1 {d.days.removeAll{$0==i}}
                                d.configure()
                            }))
                        }
                    }
                    Toggle("تضمين أسماء الطلاب في الإشعار",isOn:$d.includeNames)
                    Text("قد تظهر الأسماء على شاشة القفل حسب إعدادات المعاينة. افتح التقرير لعرض القوائم الطويلة.").font(.footnote).foregroundStyle(.secondary)
                    Button("تجربة الإشعار"){Task{await d.test()}}
                }
                Text("لآخر حساب مفتوح فقط. قد يؤخر الآيفون فحص الخلفية. عند اكتمال جميع الحلقات لا يُرسل تذكير.").font(.footnote).foregroundStyle(.secondary)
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
                    if r.count>0 {
                        Button(copied=="all" ? "تم النسخ" : "نسخ جميع الرسائل"){
                            copy(r.circles.filter{!$0.students.isEmpty}.map(\.message).joined(separator:"\n\n"),"all")
                        }
                    }
                }
            }
            if let r=d.report,r.date==dayKey(){
                ForEach(r.circles){ c in
                    Section {
                        Text(c.line).font(.headline)
                        if !c.students.isEmpty {
                            Text(c.students.joined(separator:"\n")).lineSpacing(5)
                            Button {copy(c.message,c.id)} label:{Label(copied==c.id ? "تم النسخ" : "نسخ رسالة الحلقة",systemImage:"doc.on.doc")}.buttonStyle(.borderless)
                        }
                    }
                }
            }
            if !d.identity.isEmpty {
                Section("استعادة الدخول تلقائيًا"){
                    if d.saved {Button("حذف بيانات الاستعادة",role:.destructive){d.clear()}}
                    Text("اختياري. أدخل بيانات الحساب المفتوح مرة واحدة للتحقق منها وحفظها في سلسلة مفاتيح هذا الجهاز.").font(.footnote)
                    TextField("اسم المستخدم",text:$name).textInputAutocapitalization(.never).autocorrectionDisabled().textContentType(.username)
                    SecureField("كلمة المرور",text:$password).textContentType(.password)
                    Button("تحقق واحفظ"){Task{await d.save(name,password);password=""}}.disabled(name.isEmpty || password.isEmpty || d.busy)
                }
            }
        }.navigationTitle("التنفيذ اليومي").navigationBarTitleDisplayMode(.inline)
        .onChange(of:d.identity){_,_ in name="";password="";copied=""}
        .onChange(of:d.report?.checked){_,_ in copied=""}
        .task {if !d.identity.isEmpty && d.report==nil {await d.check()}}
    }
}
