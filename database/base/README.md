# طبقة النواة وإدارة الاتصال بقاعدة البيانات (Database Base Layer)

يحتوي هذا المجلد على المكونات الأساسية للاتصال بقاعدة بيانات MySQL، وإدارة مجمّع الاتصالات (Connection Pool)، وتهيئة وفحص المخطط (Schema Initialization)، وإدارة النسخ الاحتياطي وإعادة الضبط.

---

## 📁 دليل ملفات المجلد ومسؤولياتها:

| الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`__init__.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/__init__.py) | ملف تهيئة الحزمة وتصدير المكونات الأساسية. |
| [`base.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/base.py) | واجهة إعادة التصدير وضمان التوافقية لجميع الوحدات الخارجية. |
| [`config.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/config.py) | قراءة مسارات المشروع، إعداد السجلات (Logging)، والثوابت ومحول JSON المخصص (`CustomJSONEncoder`). |
| [`connection.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/connection.py) | كلاس `ConnectionManager` لإدارة `MySQLConnectionPool` ومحرك SQLAlchemy مع مدراء السياق الآمنين (`get_db_connection`). |
| [`tables.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/tables.py) | استعلامات إنشاء وتعديل الجداول (DDL) مقسمة بشكل موديولار مع البيانات الأولية (Seed Data). |
| [`views_indexes.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/views_indexes.py) | استعلامات الـ Views والـ Indexes الموجهة للأداء العالي وتسريع لوحة التحكم والتقارير. |
| [`schema_initializer.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/schema_initializer.py) | كلاس `SchemaInitializer` لفحص بصمة المخطط (SHA-256 Fingerprint) وتحديث الجداول وإنشاء المشرف الافتراضي تلقائياً. |
| [`backup_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/backup_manager.py) | كلاس `BackupManager` لتصدير الجداول إلى ملفات CSV و JSON مضغوطة واسترجاعها. |
| [`database.py`](file:///C:/Users/moham/Desktop/New%20folder/database/base/database.py) | الكلاس المركزي `Database` كنمط كائن وحيد (Singleton) يربط كافة مكونات الاتصال والتهيئة. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/database/base/README.md) | دليل توثيق المجلد وهيكل الملفات. |
