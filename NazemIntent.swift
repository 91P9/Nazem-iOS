import AppIntents
import Foundation

struct NazemDailyIntent: AppIntent {
    static var title: LocalizedStringResource = "فحص متبقي ناظم"
    static var description = IntentDescription("يفحص تقرير الحساب النشط في موعد التذكير ويرسل المتبقي فقط.")
    static var openAppWhenRun: Bool { false }
    static var authenticationPolicy: IntentAuthenticationPolicy { .alwaysAllowed }

    @MainActor
    func perform() async throws -> some IntentResult {
        await Daily.shared.runAutomation()
        return .result()
    }
}
