import Foundation

enum CheckError: Error { case session, invalid, unavailable, http(Int), incomplete, rejected, wrongDay, duplicate, mismatch }
struct ReportCircle: Identifiable {
    let company, name: String
    var students: [String]
    var id: String { "\(company.utf8.count):\(company)\(name)" }
    var title: String { company.isEmpty ? name : name + " · " + company }
    var line: String { students.isEmpty ? "🟢 \(title) — مكتملة" : "🟠 \(title) — \(students.count)" }
    var message: String {
        "السلام عليكم ورحمة الله وبركاته\nمتبقي من التنفيذ اليومي لحلقة \(name) (\(students.count))\n" +
        students.enumerated().map { "\($0.offset+1). \($0.element)" }.joined(separator:"\n") +
        "\nنأمل إكمال الإدخال، جزاكم الله خيرًا."
    }
}
struct DailyReport {
    let date: String
    let checked: Date
    let circles: [ReportCircle]
    let completeList: Bool
    var count: Int { circles.reduce(0){ $0+$1.students.count } }
    var body: String { circles.map(\.line).joined(separator:"\n") }
    var expanded:String {
        let details=circles.filter{!$0.students.isEmpty}.map { circle in
            circle.title + " — " + circle.students.joined(separator:"، ")
        }
        return ([body]+details).joined(separator:"\n")
    }
    typealias Row = [String:Any]
    static func readRows(_ obj:Row) throws -> [Row] {
        guard ["true","1","success"].contains(String(describing:obj["status"] ?? "").lowercased()) else{throw CheckError.rejected}
        let box=obj["data"] as? Row ?? obj
        guard let list=box["data"] as? [Row] else{throw CheckError.invalid}
        for info in [obj,box,obj["meta"] as? Row ?? [:],box["meta"] as? Row ?? [:]] {
            for (key,n) in [("last_page",1),("current_page",1),("total",list.count)] {
                if let v=info[key],Int(String(describing:v)) != n {throw CheckError.incomplete}
            }
            if info["next_page_url"] is String {throw CheckError.incomplete}
        }
        return list
    }
    static func verified(day:String,rows:[Row],roster:[ReportCircle]?) throws -> DailyReport {
        do {return try DailyReport(day:day,rows:rows,roster:roster)}
        catch CheckError.mismatch {return try DailyReport(day:day,rows:rows,roster:nil)}
    }
    static func text(_ value:Any?) throws -> String {
        guard let name=value as? String, !name.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else { throw CheckError.invalid }
        return name.split(whereSeparator: { $0.isWhitespace }).joined(separator:" ")
    }
    init(day:String,rows:[Row],roster:[ReportCircle]?) throws {
        var all=[String:ReportCircle](), seen=Set<String>()
        for c in roster ?? [] {
            guard all[c.id] == nil else {throw CheckError.mismatch}
            all[c.id]=c
        }
        for row in rows {
            if let d=row["date"] as? String, !d.isEmpty, String(d.prefix(10)).replacingOccurrences(of:"/",with:"-") != day {throw CheckError.wrongDay}
            let c=ReportCircle(company:try Self.text(row["company_name"]),name:try Self.text(row["class_name"]),students:[])
            if let id=row["student_id"], !(id is NSNull), !seen.insert(c.id+"|"+String(describing:id)).inserted {throw CheckError.duplicate}
            if roster != nil && all[c.id] == nil {throw CheckError.mismatch}
            all[c.id,default:c].students.append(try Self.text(row["full_name"]))
        }
        circles=all.values.sorted { a,b in a.students.count == b.students.count ? a.title < b.title : a.students.count > b.students.count }
        date=day;checked=Date();completeList=roster != nil
    }
}

extension ReportCircle {
    var previewNames:String {
        let extra=students.count-3
        return students.prefix(3).joined(separator:"، ")+(extra>0 ? "… و\(extra) آخرين" : "")
    }
    static func phone(_ raw:String)->String? {
        let input=raw.trimmingCharacters(in:.whitespacesAndNewlines)
        var digits=""
        for (index,c) in input.enumerated(){
            if let n=c.wholeNumberValue,(0...9).contains(n){digits+=String(n)}
            else if !(c=="+" && index==0) && !" -()".contains(c){return nil}
        }
        if digits.hasPrefix("00"){digits=String(digits.dropFirst(2))}
        else if !input.hasPrefix("+") && digits.hasPrefix("05") && digits.count==10 {digits="966"+digits.dropFirst()}
        else if !input.hasPrefix("+") && digits.hasPrefix("5") && digits.count==9 {digits="966"+digits}
        guard (8...15).contains(digits.count),!digits.hasPrefix("0") else{return nil}
        if digits.hasPrefix("966") && (digits.count != 12 || !digits.hasPrefix("9665")){return nil}
        return digits
    }
    func whatsapp(_ digits:String,text:String?=nil)->URL? {
        guard Self.phone("+"+digits)==digits else{return nil}
        var components=URLComponents()
        components.scheme="whatsapp";components.host="send"
        components.queryItems=[URLQueryItem(name:"phone",value:digits),URLQueryItem(name:"text",value:text ?? message)]
        components.percentEncodedQuery=components.percentEncodedQuery?.replacingOccurrences(of:"+",with:"%2B")
        return components.url
    }
}
extension DailyReport {
    var sharedCompany:String? {Set(circles.map(\.company)).count==1 ? circles.first?.company : nil}
    var pending:[ReportCircle] {circles.filter{!$0.students.isEmpty}}
    var compact:String {
        let common=sharedCompany
        return circles.map{ c in
            let label=common==nil ? c.title : c.name
            return c.students.isEmpty ? "🟢 "+label : "🟠 "+String(c.students.count)+" · "+label
        }.joined(separator:"\n")
    }
}

struct TeacherDraft:Identifiable {
    let id:String
    var groups:[ReportCircle]
    var message:String {
        if groups.count==1 {return groups[0].message}
        return "السلام عليكم ورحمة الله وبركاته\nالمتبقي من التنفيذ اليومي\n\n"+groups.map { group in
            group.title+" (\(group.students.count))\n"+group.students.enumerated().map{"\($0.offset+1). \($0.element)"}.joined(separator:"\n")
        }.joined(separator:"\n\n")+"\nنأمل إكمال الإدخال، جزاكم الله خيرًا."
    }
    static func list(_ report:DailyReport,phone:(ReportCircle)->String?)->[TeacherDraft]{
        var drafts=[TeacherDraft]()
        for c in report.pending {
            guard let p=phone(c),ReportCircle.phone("+"+p)==p else{continue}
            if let i=drafts.firstIndex(where:{$0.id==p}){drafts[i].groups.append(c)}
            else{drafts.append(TeacherDraft(id:p,groups:[c]))}
        }
        return drafts
    }
}

struct ReminderSlot {
    let day:String
    let minute:Int
    let start:Date
    var target:Date { start.addingTimeInterval(Double(minute*60)) }
    var stamp:String {day+"."+String(minute)}
    func due(_ now:Date,done:[String],allowed:Bool)->Bool {
        let delay=now.timeIntervalSince(target)
        return allowed && delay>=0 && delay<10800 && !done.contains(stamp)
    }
    func recording(_ done:[String])->[String] {
        done.filter{$0.hasPrefix(day+".") && $0 != stamp}+[stamp]
    }
}

extension ReminderSlot {
    func backupDates(now:Date,days:[Int],done:[String],calendar:Calendar)->[Date] {
        // Fixed-offset Riyadh time. Keep room for 48 trial details plus their summary.
        (0..<14).compactMap { offset -> Date? in
            let time=target.addingTimeInterval(Double(offset*86400))
            guard days.contains(calendar.component(.weekday,from:time)),
                  offset>0 || !done.contains(stamp) else{return nil}
            let backup=time.addingTimeInterval(60)
            return backup>now ? backup : nil
        }
    }
}
