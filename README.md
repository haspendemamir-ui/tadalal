# تطبيق تدلل (Flutter) — تطبيق واحد للعميل والفني

**تطبيق واحد** (Android + iOS) للعميل والفني معًا:
1. أول شاشة: **أنا عميل** / **أنا فني** (الاختيار بيتحفظ، وفيه زر للتبديل في شاشة الدخول).
2. **العميل**: يسجّل/يدخل زي الموقع بالظبط (اسم + موبايل + كلمة مرور + الموافقة على الشروط + شرائح التعريف + كود التحقق) ثم يطلب الخدمات ويتابع الطلب والفني على الخريطة.
3. **الفني**: دخول برقم الموبايل + كلمة المرور (الحساب لازم يكون معتمد من الأدمن)، وله شاشاته الخاصة: الطلبات القريبة، إرسال الأسعار، شغلي، الأرباح. وزر «قدّم للعمل كفني» بيفتح صفحة التسجيل في الموقع (لو الأدمن فعّل تسجيل الفنيين).
4. بعد الدخول التطبيق يفتح على الواجهة المناسبة لنوع الحساب تلقائيًا (حتى لو غيّرت الاختيار قبلها).

كل التحكم من الموقع: لون الشركة، وضع الصيانة، إجبار التحديث، روابط المتجر، الإعلانات، أرقام الدعم، الـ SMS/واتساب/الإيميل (Owner → Mobile apps control / Admin → Mobile apps).

> ⚠️ **مهم:** الكود اتكتب واتراجع نحويًا لكن **لم يتم تشغيله/ترجمته** (مفيش Dart SDK في بيئة الكتابة). أول حاجة تعملها: `flutter analyze` — لو ظهر أي خطأ صغير ابعتهولي وأصلحه فورًا.

---

## 0) الملفات المهمة (الـ yaml)
| الملف | وظيفته |
|---|---|
| `pubspec.yaml` | تعريف المشروع والمكتبات (ده اللي كان ناقص) |
| `analysis_options.yaml` | قواعد التحليل |
| `.github/workflows/build.yml` | يبني APK/AAB على GitHub تلقائيًا (بدون Flutter عندك) |
| `tools/make_app.dart app` | يولّد مجلدي android/ios للتطبيق الواحد (`com.tadalal.app`) ويضبط الصلاحيات (بما فيها خدمة الموقع في الخلفية) والأيقونات |

## 1) التجهيز مرة واحدة
1. ثبّت Flutter: https://docs.flutter.dev/get-started/install ثم `flutter doctor` (وافق على تراخيص Android: `flutter doctor --android-licenses`).
2. ثبّت Android Studio (للـ Android SDK والمحاكي). لـ iOS تحتاج Mac + Xcode.
3. في الموقع: Owner → الشركة → Modules and Plans → فعّل **Mobile API**، وتأكد الشركة Active. وخذ **company code** من Admin → Mobile apps.

## 2) توليد التطبيق
من جذر المشروع (فيه `pubspec.yaml`):

```bash
dart tools/make_app.dart app --api-base https://your-site.com --company your-code

dart tools/make_app.dart app    --api-base https://your-site.com --company your-code
```
الناتج في `build_apps/app` و `build_apps/app`. بعدها:
```bash
cd build_apps/app
flutter pub get
flutter analyze
flutter run
```
(`--api-base` و `--company` اختياريين؛ لو سبتهم فاضيين التطبيق يسألك عنهم أول مرة.)

## 3) الربط باللوكل (موقعك على جهازك)
الموقع على جهازك (XAMPP / Laragon / Docker) مثلًا على `http://localhost/tadalal`.

**أ) محاكي Android:** المحاكي يشوف جهازك على العنوان `10.0.2.2`:
```bash
dart tools/make_app.dart app --api-base http://10.0.2.2/tadalal --company demo --dev-http
```
**ب) موبايل حقيقي على نفس الواي فاي:**
1. اعرف IP جهازك: Windows `ipconfig` ← IPv4 (مثلًا `192.168.1.5`) | Mac/Linux `ifconfig`.
2. تأكد Apache شغال ومسموح من الجدار الناري على بورت 80، وافتح `http://192.168.1.5/tadalal/` من متصفح الموبايل — لازم يفتح الموقع.
3. ولّد التطبيق:
```bash
dart tools/make_app.dart app --api-base http://192.168.1.5/tadalal --company demo --dev-http
cd build_apps/app && flutter pub get && flutter run
```
**`--dev-http` للتجربة فقط** (بيسمح بـ http). ممنوع في نسخة المتجر.

**ج) من أي مكان (بدون نفس الواي فاي) — HTTPS مؤقت للوكل:** شغّل نفق مجاني:
```bash
cloudflared tunnel --url http://localhost:80      # أو: ngrok http 80
```
هيدّيك رابط `https://xxxx.trycloudflare.com` استخدمه في `--api-base` (بدون `--dev-http`).

> لو ظهرت "bad server": الرابط غلط أو الـ Mobile API مش مفعّل للشركة. لو "network": الموبايل مش شايف الجهاز (IP/جدار ناري/نفس الشبكة).

## 4) بناء ملفات التسليم
```bash
cd build_apps/app
flutter build apk --release          # build/app/outputs/flutter-apk/app-release.apk  (تثبيت مباشر)
flutter build appbundle --release    # build/app/outputs/bundle/release/app-release.aab (لـ Google Play)
```
iOS (على Mac فقط): `flutter build ipa --release` ثم ارفعه من Xcode/Transporter.

## 5) GitHub
```bash
git init && git add . && git commit -m "Tadalal Flutter apps"
git branch -M main
git remote add origin https://github.com/YOUR_USER/tadalal-flutter.git
git push -u origin main
```
(الـ `.gitignore` مانع رفع المفاتيح و `build_apps/`.)

**بناء تلقائي على GitHub:** Settings → Secrets and variables → Actions:
- تبويب **Variables**: `API_BASE` = رابط موقعك HTTPS ، `COMPANY_CODE` = كود الشركة.
- تبويب **Secrets** (لنسخة Google Play الموقّعة): `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
ثم Actions → **Build apps** → Run workflow (أو `git tag v1.0.0 && git push --tags`). النتيجة في **Artifacts** (APK + AAB لكل تطبيق). وعند الـ tag بيتحط الـ APK في صفحة **Releases** = **رابط تحميل مباشر** للتطبيق.

## 6) Google Play (رابط للتطبيق)
1. حساب Google Play Console (رسم تسجيل لمرة واحدة 25$).
2. أنشئ مفتاح التوقيع **مرة واحدة واحتفظ به ولا تضيعه ولا ترفعه على GitHub**:
```bash
keytool -genkey -v -keystore upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
base64 -w0 upload.jks     # (Mac: base64 -i upload.jks) → قيمة ANDROID_KEYSTORE_BASE64
```
محليًا: ضع `build_apps/app/android/key.properties`:
```
storeFile=/المسار/الكامل/upload.jks
storePassword=...
keyAlias=upload
keyPassword=...
```
ثم `flutter build appbundle --release` (يتوقّع بنفس المفتاح تلقائيًا).
3. Play Console → Create app (واحد للعميل `com.tadalal.client` وواحد للفني `com.tadalal.tech`) → ارفع `app-release.aab` في **Internal testing** أولًا → أضف إيميلات المختبرين → ينتج **رابط opt-in** تشاركه فورًا.
4. المطلوب للنشر العام: سياسة خصوصية (رابط)، Data safety، تبرير صلاحية الموقع، لقطات شاشة، أيقونة 512 (موجودة في `store/client/play-icon-512.png` و `store/tech/...`). حسابات المطورين الشخصية الجديدة تحتاج غالبًا اختبار مغلق (عدد مختبرين لمدة أسبوعين) قبل الإنتاج — راجع شروط Google الحالية.
5. بعد النشر رابط التطبيق: `https://play.google.com/store/apps/details?id=com.tadalal.client` — **حطه في الموقع**: Owner → الشركة → Mobile apps control → Android store link (والحد الأدنى/الأحدث للنسخة) فتظهر زر "تحديث" في التطبيق تلقائيًا.

## 7) حدود معروفة
- لا يوجد Push Notifications (الإشعارات داخل التطبيق + تحديث تلقائي كل 15–20 ثانية أثناء فتح التطبيق).
- تتبّع موقع الفني يعمل والتطبيق مفتوح فقط (أثناء حالة "في الطريق").
- الخرائط OpenStreetMap (بدون مفتاح). للاستخدام الكثيف استخدم مزود تايلات خاص.
- اللغة: عربي/إنجليزي بتبديل فوري، واتجاه RTL تلقائي.


---

## المرحلة 26: ما الجديد
- **تطبيق واحد** بدل اثنين + شاشة اختيار الدور (`lib/shared/auth.dart: RoleScreen`).
- **تتبع الموقع (Live location) اتصلّح**: الفني كان بيبعت موقعه بس لما يتحرك 20 متر ولما التطبيق مفتوح. دلوقتي: أول موقع بيتبعت فورًا، ونبضة كل 8 ثواني حتى لو واقف، وخدمة Foreground على Android (إشعار دائم) و Background location على iOS عشان يكمل لو فتح خرائط أو قفل الشاشة (`lib/tech/store.dart`).
- **تزامن لحظي**: كل ثلاث ثواني التطبيق بيسأل `GET /sync?k=...` (رد صغير جدًا) ويحدّث الشاشة **فقط** لو في تغيير (`Live(syncKey: ...)` في `lib/ui/kit.dart`). المفاتيح: `orders`, `order:ID`, `track:ID`, `tjobs`, `nearby`, `n`.
- **الحد الأدنى للسعر**: بيظهر تحت خانات السعر ويتم التحقق منه قبل الإرسال (والسيرفر بيرفض برضه).
- **الإعلانات**: شريط إعلانات في أول شاشة العميل (`lib/shared/ads.dart`) يتحكم فيه الـ Owner فقط من الموقع.
- تأكد أن Owner → الشركة → **Mobile apps control** فيه رابط واحد للتطبيق (Play / App Store) بدل اثنين.


---

## المرحلة 27: ما الجديد
- **مسار بين الفني والعميل**: خريطة بنقطتين وخط مسار ملوّن، المسافة والوقت بينقصوا كل ما الفني يقرّب (يتحدث كل ~25 ثانية أو لما يتحرك 40 متر). عند العميل المسار بلون الشركة، وعند الفني بلون برتقالي (`RouteMap` في `lib/shared/map.dart`، المسار من OSRM المجاني وعند فشله خط مستقيم).
- **خريطة عند الفني**: تبويب «قريب مني» فيه خريطة بكل الطلبات المفتوحة داخل نطاقه (5/10/25 كم) وتضغط على أي علامة لتفتح الطلب. الفني كمان عنده مفتاح **أنا متاح** (Online).
- **الفنيين القريبين عند العميل (زي أوبر)**: كارت «فنيون بالقرب منك» في الرئيسية وفي شاشة طلب الخدمة (`lib/client/nearby_techs.dart`).
- **اللايف لوكيشن**: الطلب يتقبل من غير ما يكتب العنوان، والعنوان بيتملأ لوحده من الموقع.
- **الدفع النقدي**: نقدًا هو الاختيار الافتراضي وزر واحد «دفعت نقدًا - إنهاء الطلب» بدون انتظار أحد.
- **تقييم العميل** من الفني في أي وقت بعد قبول الشغل.
- **الاكتشاف التلقائي للسيرفر**: التطبيق بيدوّر على شبكة الواي فاي (المنافذ 80 / 8080 / 8099، والمجلدات `/` و`/tadalal`) ويتصل بالسيرفر ويختار الشركة تلقائيًا لو فيه شركة واحدة. لو الـ IP اتغيّر بيدوّر تاني لوحده. يقدر الأونر يضيف عناوين إضافية من الموقع. مفيش حاجة تتكتب في التطبيق.
- **التحكم الكامل في التصميم من الموقع** (الألوان، الاستدارة، الظل، حجم الخط، الأزرار المتدرجة، إظهار/إخفاء الإعلانات والفنيين القريبين): الأدمن/الأونر ← «تصميم التطبيق».
- **GitHub**: `API_BASE` و `COMPANY_CODE` بقوا اختياريين. بناء بتاج `v1.0.1` بيرفع الـ APK في Release؛ حط رابط الـ Release في صفحة «Mobile apps» بالموقع لحد ما التطبيق ينزل على Google Play و App Store.
- **ملاحظة مهمة**: `--dev-http` بقى افتراضي (السيرفر عادةً على الشبكة المحلية بـ http). لبناء نسخة للمتاجر بدومين https فقط استخدم `--https-only`.


---

## المرحلة 28: ما الجديد
- **كود الدولة بجانب الرقم**: قائمة الدول من الموقع (الأدمن يفعّل ويضيف دول)، العلم وكود الدولة، عداد الأرقام، ورسالة خطأ بعدد الأرقام الصحيح لكل دولة (`lib/ui/phone_field.dart`). الدولة بتتبعت مع كل طلب فيه رقم.
- **اختيار وسيلة استلام الكود**: SMS أو واتساب أو بريد (حسب المفعّل من الأونر)، مع خانة البريد عند اختياره. إعادة تعيين كلمة المرور بقت شغالة للفني كمان.
- **الكوبونات**: شريط عروض في الرئيسية (اضغط لنسخ الكود) — مكانه يتحدد من «مركز التحكم في التطبيق».
- **الاستطلاعات** (تصويت مرة واحدة ثم النتائج) و**الشكاوى والاقتراحات** (من «حسابي»، والإدارة بترد).
- **ترتيب الرئيسية** من الموقع: banners / coupons / ads / nearby / polls / services.
- **التصميم من الموقع**: ثيمات، لون/تدرج/صورة خلفية، صورة على الأزرار، الاستدارة والظل وحجم الخط. التعديل بيتحفظ كمسودة ولا يظهر في التطبيق إلا بزر «تطبيق التعديلات على الموبايل» (وبعدها التطبيق بيتحدث لوحده خلال ثواني من `GET cfg-version`).
- شلت الأرقام (الإحداثيات) اللي كانت بتظهر جنب «تم إضافة الموقع»، ورسائل الخطأ بقت جمل واضحة بدون أكواد.
- تم إصلاح خطأ البناء (`isDotted`): الخط المقدَّر على الخريطة بقى بلون أفتح بدل خاصية غير موجودة في flutter_map 7.
