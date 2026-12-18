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
        precondition(!report.compact.contains("مجمع"))
        precondition(ReportCircle.phone("٠٥٠ ١٢٣ ٤٥٦٧")=="966501234567")
        precondition(ReportCircle.phone("05x")==nil)
        let drafts=TeacherDraft.list(report){_ in "966501234567"}
        precondition(drafts.count==1 && drafts[0].groups.count==2 && drafts[0].message.contains("طالب 3"))
        let separate=TeacherDraft.list(report){$0.name=="أ" ? "966501234567":"966501234568"}
        precondition(separate.count==2 && !separate[0].message.contains("طالب 1"))
        let url=report.circles[0].whatsapp("966501234567",text:"س & +")!
        precondition(URLComponents(url:url,resolvingAgainstBaseURL:false)?.queryItems?.last?.value=="س & +")
        let midnight=Date(timeIntervalSince1970:0)
        let first=ReminderSlot(day:day,minute:1200,start:midnight)
        let second=ReminderSlot(day:day,minute:1230,start:midnight)
        precondition(!first.due(first.target.addingTimeInterval(-1),done:[],allowed:true))
        precondition(first.due(first.target,done:[],allowed:true))
        let handled=first.recording([])
        precondition(!first.due(first.target.addingTimeInterval(60),done:handled,allowed:true))
        precondition(second.due(second.target,done:handled,allowed:true))
        precondition(!second.due(second.target,done:handled,allowed:false))
        let both=second.recording(handled)
        precondition(!first.due(second.target,done:both,allowed:true))
        precondition(!second.due(second.target,done:both,allowed:true))
        let tomorrow=ReminderSlot(day:"2026-12-19",minute:1200,start:midnight.addingTimeInterval(86400))
        precondition(tomorrow.due(tomorrow.target,done:both,allowed:true))
        precondition(tomorrow.recording(both).count==1)
        var cal=Calendar(identifier:.gregorian)
        cal.timeZone=TimeZone(identifier:"Asia/Riyadh")!
        let week=Array(1...7)
        let backups=first.backupDates(now:midnight,days:week,done:[],calendar:cal)
        precondition(backups.count==14 && backups.first==first.target.addingTimeInterval(60))
        precondition(first.backupDates(now:first.target,days:week,done:handled,calendar:cal).count==13)
        precondition(second.backupDates(now:first.target,days:week,done:handled,calendar:cal).first==second.target.addingTimeInterval(60))
        precondition(first.backupDates(now:midnight,days:[],done:[],calendar:cal).isEmpty)
        print("Daily checks passed")
    }
}
