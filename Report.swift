import Foundation

enum CheckError: Error { case session, invalid, unavailable }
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
    static func text(_ value:Any?) throws -> String {
        guard let name=value as? String, !name.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else { throw CheckError.invalid }
        return name.split(whereSeparator: { $0.isWhitespace }).joined(separator:" ")
    }
    init(day:String,rows:[Row],roster:[ReportCircle]?) throws {
        var all=[String:ReportCircle](), seen=Set<String>()
        for c in roster ?? [] {
            guard all[c.id] == nil else {throw CheckError.invalid}
            all[c.id]=c
        }
        for row in rows {
            if let d=row["date"] as? String, !d.isEmpty, String(d.prefix(10)) != day {throw CheckError.invalid}
            let c=ReportCircle(company:try Self.text(row["company_name"]),name:try Self.text(row["class_name"]),students:[])
            if let id=row["student_id"], !(id is NSNull), !seen.insert(c.id+"|"+String(describing:id)).inserted {throw CheckError.invalid}
            if roster != nil && all[c.id] == nil {throw CheckError.invalid}
            all[c.id,default:c].students.append(try Self.text(row["full_name"]))
        }
        circles=all.values.sorted { a,b in a.students.count == b.students.count ? a.title < b.title : a.students.count > b.students.count }
        date=day;checked=Date();completeList=roster != nil
    }
}
