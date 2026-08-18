# وحدة نماذج التحقق وهياكل البيانات (Pydantic Schemas Module)

يحتوي هذا المجلد على نماذج Pydantic المسؤولة عن تدقيق صحة البيانات المدخلة والمخرجة عبر واجهات البرمجة (Request / Response Schemas) وتوليد وثائق OpenAPI / Swagger التلقائية لدعم تكامل واجهات React بكل سلاسة.

---

## 📁 دليل ملفات المجلد ومسؤولياتها:

| الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`__init__.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/__init__.py) | تصدير كافة هياكل ونماذج البيانات. |
| [`auth.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/auth.py) | نماذج تسجيل الدخول، إنشاء الحسابات، رموز JWT، وتغيير كلمات المرور. |
| [`client.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/client.py) | نماذج المنشآت الصحية (مستشفيات، مخابر، صيدليات) والتسجيل والتعديل. |
| [`convention.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/convention.py) | نماذج الاتفاقيات والعقود السنوية وتنبيهات التجديد. |
| [`pickup.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/pickup.py) | نماذج طلبات الجمع والجدولة وتعيين السائقين والشاحنات. |
| [`manifest.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/manifest.py) | نماذج استمارة التتبع الرقمية (BSD)، الأوزان المعتمدة والتوقيعات الإلكترونية. |
| [`treatment.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/treatment.py) | نماذج دفعات الحرق بدرجات حرارة +1200°C وسجلات الحجرات والرماد. |
| [`certificate.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/certificate.py) | نماذج شهادات الإتلاف الرسمية والتحقق المشفر عبر QR Code. |
| [`invoice.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/invoice.py) | نماذج الفوترة، بنود الفواتير، المدفوعات، وكشوف الحسابات المالية. |
| [`public_quote.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/public_quote.py) | نماذج حاسبة التكاليف التقديرية وطلبات التسعير السريعة (Devis en ligne). |
| [`dashboard.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/dashboard.py) | نماذج مؤشرات الأداء للوحات تحكم الإدارة، السائق، والعميل. |
| [`report.py`](file:///C:/Users/moham/Desktop/New%20folder/schemas/report.py) | نماذج تقارير الامتثال الرقابي الموجهة لوزارتي البيئة والصحة. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/schemas/README.md) | دليل توثيق المجلد وهيكل الملفات. |
