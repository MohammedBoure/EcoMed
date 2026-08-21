# واجهات برمجة التطبيقات - الإصدار الأول (API v1 Endpoints)

يحتوي هذا المجلد على كافة موجهات ومسارات واجهة برمجة التطبيقات (API Routers) المجهزة للربط مع تطبيق الـ React المستقبلي وتطبيقات الهواتف الخاصة بالسائقين والمفتشين.

---

## 📁 دليل ملفات المجلد ومسؤولياتها:

| الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`__init__.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/__init__.py) | تجميع ودمج كافة الموجهات داخل `api_v1_router`. |
| [`auth.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/auth.py) | مسارات تسجيل الدخول، استخراج ملف المستخدم، وتغيير كلمة المرور. |
| [`users.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/users.py) | مسارات إدارة حسابات المستخدمين والصلاحيات الدقيقة للمشرفين. |
| [`clients.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/clients.py) | مسارات إدارة المنشآت الصحية (مستشفيات، مخابر، عيادات، صيدليات). |
| [`conventions.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/conventions.py) | مسارات العقود السنوية وتنبيهات التجديد قبل 30 يوماً. |
| [`pickups.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/pickups.py) | مسارات طلبات الجمع وإسناد السائقين والشاحنات ومتابعة الحالات. |
| [`manifests.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/manifests.py) | مسارات استمارة التتبع الرقمية (BSD)، التوقيع الميداني، والأرشيف غير المحدود. |
| [`treatment.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/treatment.py) | مسارات دورات الحرق (+1200°C)، تسجيل درجات الحرارة والرماد المتخلف. |
| [`certificates.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/certificates.py) | مسارات إصدار شهادات الإتلاف الرسمية مع رمز QR وتوليد ملفات الـ PDF. |
| [`invoices.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/invoices.py) | مسارات الفوترة والمدفوعات وكشوف الحسابات المالية المفصلة. |
| [`dashboard.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/dashboard.py) | مسارات لوحات التحكم التفاعلية للمدير التنفيذي، السائق، وبوابة العميل. |
| [`public.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/public.py) | مسارات الموقع التعريفي، حاسبة التكاليف، طلب تسعيرة (Devis)، والتحقق من الـ QR. |
| [`reports.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/reports.py) | مسارات تقارير الامتثال الرقابي المعتمدة لمديرية البيئة ووزارة الصحة. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/v1/README.md) | دليل توثيق المجلد وهيكل الملفات. |
