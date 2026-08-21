# وحدة النواة والإعدادات المركزية (Core Module)

يحتوي هذا المجلد على إعدادات التطبيق العامة، وقراءة متغيرات البيئة (`.env`)، وإدارة التوثيق والأمان وتشفير رموز JWT والتحقق من الصلاحيات (Role-Based Access Control).

---

## 📁 دليل ملفات المجلد ومسؤولياتها:

| الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`__init__.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/core/__init__.py) | تصدير إعدادات ودوال الأمان الأساسية. |
| [`config.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/core/config.py) | إعدادات التطبيق عبر كلاس `Settings` من مكتبة Pydantic، مسارات CORS، وبيانات المنشأة الرسمية. |
| [`security.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/core/security.py) | توليد وفحص الـ JWT Access/Refresh Tokens، دوال التحقق من الجلسات والتحقق من أدوار المستخدمين (`require_roles`). |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/backend/core/README.md) | دليل توثيق المجلد وهيكل الملفات. |
