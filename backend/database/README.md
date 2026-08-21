# حزمة إدارة قواعد البيانات والعمليات (EcoMed Database Layer)

يحتوي هذا المجلد على مدراء الأعمال (Business Data Managers) المتخصصين في إدارة كافة جوانب منظومة معالجة وحرق النفايات الطبية والصيدلانية، مع تطبيق نمط التحميل الكسول (Lazy Loading) والربط مع مجمّع اتصالات MySQL و SQLite.

---

## 📁 دليل ملفات المجلد ومسؤولياتها:

| الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`__init__.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/__init__.py) | نقطة الوصول المركزية وتوفير كائن `EcoMedDataManager` و `data_manager` والتحميل الكسول. |
| [`base/`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/README.md) | مجلد طبقة الاتصال الأساسية، مجمّع الاتصالات، الجداول، والتهيئة التلقائية. |
| [`user_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/user_manager.py) | إدارة المستخدمين، المصادقة المشفرة (Bcrypt / Passlib)، التحقق من الصلاحيات والأدوار. |
| [`client_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/client_manager.py) | إدارة المنشآت الصحية (مستشفيات، مخابر، عيادات، صيدليات)، تتبع الأرصدة والبيانات. |
| [`convention_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/convention_manager.py) | إدارة الاتفاقيات والعقود السنوية، خطط التسعير، ورصد تنبيهات التجديد قبل 30 يوماً. |
| [`pickup_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/pickup_manager.py) | إدارة دورة حياة طلبات الجمع (On-Demand & Scheduled)، وتعيين السائقين والشاحنات. |
| [`manifest_bsd_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/manifest_bsd_manager.py) | إدارة استمارة التتبع الرقمية (BSD)، تسجيل الوزن الميداني الدقيق والتوقيع الإلكتروني. |
| [`treatment_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/treatment_manager.py) | إدارة دورات الحرق والمعالجة الحرارية المزدوجة (+1200°C)، سجلات درجات الحرارة والرماد. |
| [`certificate_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/certificate_manager.py) | توليد شهادات الإتلاف والحرق الرسمية ورموز التحقق المشفرة (QR Code) للمفتشين. |
| [`invoice_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/invoice_manager.py) | إدارة الفوترة وحساب التكاليف بالوزن أو الاشتراك، تسجيل المدفوعات وكشف الحساب المالي. |
| [`public_quote_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/public_quote_manager.py) | معالجة طلبات التسعير عبر الموقع العام (Devis en ligne) وحاسبة التكلفة التقديرية. |
| [`reports_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/reports_manager.py) | توليد تقارير الامتثال البيئي والصحي لمديرية البيئة ووزارة الصحة، ومؤشرات الأداء (KPIs). |
| [`system_log_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/system_log_manager.py) | تسجيل حركات النظام والتدقيق الأمني (Audit Logs) لضمان الشفافية. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/README.md) | دليل توثيق المجلد وهيكل الملفات. |
