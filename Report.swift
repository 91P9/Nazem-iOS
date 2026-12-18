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
