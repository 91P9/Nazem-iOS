# Nazem-iOS

مصدر تطبيق Nazem Plus 3.2، البناء 32، بمعرّف `com.nazemviewer.qa32` وحد أدنى iOS 17.

## البناء والتحقق

استخدم macOS مع Xcode 26 وiPhoneOS SDK 26 أو أحدث. تشغيل `bash build.sh` يولّد `ناظم 32.ipa` بعد فحص ملف arm64 والموارد وبيانات الحزمة. يظهر التطبيق على الهاتف باسم «ناظم». حزمة QA غير موقّعة وتحتاج توقيعًا وملف تهيئة التثبيت المناسبين قبل تثبيتها على iPhone. تُستخدم أرقام البناء بالتسلسل؛ البناء الحالي 32.

مسار `.github/workflows/build-nazem-3.2-updated.yml` يقرأ الملفات المفصولة ويعمل على `macos-26-intel`. تُحفظ وصفات الإصدارات السابقة في المستودع كما هي.

لتشغيل الاختبارات المعزولة من جذر المشروع:

```bash
for test in test-ui.js test-native.js test-integrity.js test-contrast.js; do node "$test" || exit; done
python3 -m unittest discover -s tests -p 'test_ipa.py'
```

يمكن تنفيذ اختبار Chromium المعزول بأداة Python Playwright وChromium عبر `python3 tests/chromium-smoke.py`. يستبدل الاختبار كل اتصال بصفحة اصطناعية في الذاكرة.

[تقرير QA ومصفوفة التحقق](QA-REPORT.md)
