import Foundation
@main struct DailyTests {
    static func main() throws {
        let day="2026-12-18"
        let roster=["أ","ب","ج"].map{ReportCircle(company:"مجمع",name:$0,students:[])}
        func row(_ id:Int,_ group:String)->DailyReport.Row {
            ["company_name":"مجمع","class_name":group,"full_name":"طالب \(id)","date":day,"student_id":id]
        }
        let entries=[row(1,"أ"),row(2,"ب"),row(3,"ب")]
        let report=try DailyReport(day:day,rows:entries,roster:roster)
        precondition(report.count==3 && report.circles.map(\.name)==["ب","أ","ج"])
        precondition(!report.circles[0].message.contains("طالب 1"))
        precondition(report.expanded.contains("طالب 1") && !report.body.contains("طالب 1"))
        let empty=try DailyReport(day:day,rows:[],roster:roster)
        precondition(empty.count==0 && empty.circles.count==3)
        let teacher=try DailyReport(day:day,rows:[entries[0]],roster:nil)
        precondition(!teacher.completeList && teacher.circles.count==1)
        for bad in [[entries[0],entries[0]],[row(5,"د")],[(["date":"2026-12-17"] as DailyReport.Row).merging(entries[0]){old,_ in old}],[[:]]] as [[DailyReport.Row]] {
            precondition((try? DailyReport(day:day,rows:bad,roster:roster))==nil)
        }
        let partial=try DailyReport.verified(day:day,rows:entries,roster:[roster[0]])
        precondition(partial.count==3 && !partial.completeList)
        let nested=try DailyReport.readRows(["status":1,"data":["data":entries,"total":"3"] as DailyReport.Row])
        precondition(nested.count==3)
        precondition((try? DailyReport.readRows(["status":false,"data":[]]))==nil)
        precondition((try? DailyReport.readRows(["status":true,"data":entries,"last_page":"2"]))==nil)
        print("Daily checks passed")
    }
}
