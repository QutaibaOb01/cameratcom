# CAMERATCOM — متجر معدات التصوير

متجر إلكتروني بالعربي والإنجليزي، وضع فاتح وداكن، ولوحة أدمن لإضافة المنتجات والأقسام. الشراء يتم عبر **واتساب**: العميل يختار منتجاته، يدخل اسمه ورقمه ومنطقة التوصيل، وبتنفتح محادثة واتساب على رقم المتجر (`+962 79 831 3778`) فيها ملخص الطلب كامل.

المتجر مضبوط لفلسطين: الأسعار بالشيكل (₪)، ومناطق التوصيل الافتراضية الضفة الغربية والقدس والداخل، ولكل منطقة رسوم بتحددها من لوحة الأدمن.

- **الاستضافة:** GitHub Pages (مجانية)
- **قاعدة البيانات وتسجيل الدخول:** Firebase — Firestore + Authentication (الخطة المجانية Spark)
- **صور المنتجات:** تنضغط تلقائياً بالمتصفح وتنحفظ داخل Firestore، فما بتحتاج Firebase Storage المدفوع

> طول ما `firebase-config.js` فاضي، الموقع بيشتغل **نسخة تجريبية**: منتجات للعرض والبيانات بتنحفظ بالمتصفح بس.
> دخول الأدمن التجريبي: `admin@cameratcom.com` / `admin123`

---

## المميزات

**المتجر**
- الرئيسية: واجهة قابلة للتعديل، الأقسام، منتجات مميزة، العروض، وصل حديثاً، خطوات الطلب
- صفحة كل المنتجات وصفحة لكل قسم، بحث عربي/إنجليزي، فلترة بالماركة والتوفر، ترتيب بالسعر
- صفحة المنتج: معرض صور، السعر والخصم، الحالة (متوفر / عند الطلب / غير متوفر)، الكمية، الوصف والمواصفات، منتجات مشابهة، استفسار عبر واتساب
- السلة والمفضلة (محفوظة بالمتصفح)
- إتمام الطلب: **تسجيل دخول أو متابعة كضيف** ← الاسم والرقم وطريقة الاستلام (توصيل/استلام من المحل) ومنطقة التوصيل والمدينة والعنوان ← رسالة واتساب جاهزة برقم طلب ورسوم التوصيل حسب المنطقة
- حساب العميل: تسجيل بالإيميل أو Google، حفظ البيانات، سجل الطلبات، استعادة كلمة المرور
- عربي (RTL) وإنجليزي، وضع فاتح وداكن، ويشتغل على الجوال

**لوحة الأدمن** (`/admin` أو `#admin`)
- نظرة عامة: طلبات جديدة، منتجات ظاهرة، عملاء، قيمة الطلبات المكتملة
- المنتجات: إضافة/تعديل/حذف، رفع حتى 8 صور أو لصق رابط صورة، الاسم والوصف والمواصفات بالعربي والإنجليزي، سعر قبل الخصم، مميز، إخفاء/إظهار
- الأقسام: إضافة/تعديل/حذف، أيقونة، ترتيب، وزر "أقسام جاهزة"
- الطلبات: كل الطلبات اللي انبعتت عبر واتساب مع حالتها (جديد/مؤكد/مكتمل/ملغي) وزر مراسلة العميل
- العملاء المسجلين
- الإعدادات: رقم واتساب الطلبات، رقم الهاتف، العملة، **مناطق التوصيل ورسوم كل منطقة** (إضافة/حذف مناطق)، العنوان، ساعات العمل، شريط الإعلان، نص وصورة الواجهة، روابط التواصل الاجتماعي

---

## التشغيل خطوة بخطوة

### 1) GitHub Pages
1. ارفع الملفات على ريبو (مثلاً `cameratcom`) — الريبو لازم يكون **Public** على الحساب المجاني.
2. من الريبو: **Settings ← Pages ← Build and deployment**: Source = `Deploy from a branch`، Branch = `main` و `/ (root)` ← **Save**.
3. بعد دقيقة أو دقيقتين الموقع بيكون على: `https://<اسم-حسابك>.github.io/cameratcom/`

### 2) Firebase
1. [console.firebase.google.com](https://console.firebase.google.com) ← **Create a project**.
2. **Build ← Authentication ← Get started** ← فعّل **Email/Password** و **Google**.
3. **Authentication ← Settings ← Authorized domains ← Add domain**: أضف `<اسم-حسابك>.github.io`
4. **Build ← Firestore Database ← Create database** ← Production mode.
5. **Firestore ← Rules**: امسح الموجود والصق محتوى ملف [`firestore.rules`](firestore.rules) ← **Publish**.
6. **⚙️ Project settings ← Your apps ← `</>`** ← سجّل تطبيق ويب ← انسخ قيم `firebaseConfig`.
7. افتح `firebase-config.js` بالريبو، الصق القيم، واحفظ (Commit).

### 3) حساب الأدمن
افتح `https://<اسم-حسابك>.github.io/cameratcom/#admin` **فوراً بعد ربط Firebase**.
أول حساب بينعمل من هالصفحة بصير هو الأدمن (وبعدها ما حدا بقدر ياخذ الصلاحية).

### 4) أضف المتجر
من لوحة الأدمن: **الأقسام ← إضافة أقسام جاهزة** (أو أقسامك)، بعدين **المنتجات ← إضافة منتج**، وراجع **الإعدادات**: رقم واتساب الطلبات (افتراضياً `962798313778`) ورسوم التوصيل لكل منطقة.

---

## ملاحظات
- **حدود الخطة المجانية:** Firestore بيعطي 50,000 قراءة باليوم. المتجر بيحفظ المنتجات بمتصفح الزائر وما بعيد تحميلها إلا إذا تغيّر إشي، والصور بتنحمّل بس لما تبين على الشاشة. هذا بكفي لمتجر بادئ؛ وإذا كبر المتجر بتقدر ترقّي لخطة Blaze (الدفع حسب الاستخدام).
- **حجم الصور:** الصورة بتنضغط تلقائياً لحد 1400 بكسل (حوالي 700KB كحد أقصى) قبل الحفظ.
- **الطلبات:** الطلب بينحفظ بلوحة الأدمن وبينبعت ملخصه على واتساب. العميل بقدر يعدّل نص الرسالة قبل الإرسال، فاعتمد على **رقم الطلب** وطابقه مع لوحة الأدمن.
- **تعديل النصوص:** كل نصوص الموقع بالعربي والإنجليزي موجودة في `assets/i18n.js`.

## الملفات
```
index.html              صفحة الموقع
firebase-config.js      إعدادات Firebase (الصق قيمك هون)
firestore.rules         قواعد حماية قاعدة البيانات
admin/index.html        تحويل من /admin للوحة التحكم
assets/app.js           المتجر ولوحة الأدمن
assets/app.css          التصميم (فاتح/داكن، عربي/إنجليزي)
assets/i18n.js          النصوص + الإعدادات الافتراضية
assets/store-firebase.js  الربط مع Firebase
assets/store-demo.js    النسخة التجريبية (بدون Firebase)
assets/demo-data.js     منتجات النسخة التجريبية
```

## تشغيل محلي
```bash
python3 -m http.server 8000
# افتح http://localhost:8000
```

---

### English summary
Bilingual (Arabic/English) camera-gear store with light/dark mode, customer sign-in or guest checkout, and an admin panel for products, categories, orders, customers and settings. Set up for Palestine: prices in shekels (₪), delivery areas (West Bank, Jerusalem, 48 areas) with a fee per area, editable by the admin. Checkout sends an order summary to the shop's WhatsApp (`+962 79 831 3778`). Hosted on GitHub Pages, data in Firebase (Firestore + Auth, free Spark plan; product images are compressed client-side and stored in Firestore). Setup: enable Pages, create a Firebase project (Email/Password + Google auth, authorized domain `<user>.github.io`, Firestore with `firestore.rules`), paste the web config into `firebase-config.js`, then open `#admin` and create the first (admin) account.
