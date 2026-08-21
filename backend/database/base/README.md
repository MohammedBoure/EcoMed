# طبقة النواة وإدارة الاتصال بقاعدة البيانات (Database Base Layer)

يحتوي هذا المجلد على المكونات الأساسية للاتصال بقواعد بيانات MySQL و SQLite، وإدارة مجمّع الاتصالات (Connection Pool)، وتهيئة وفحص المخطط (Schema Initialization)، وإدارة النسخ الاحتياطي وإعادة الضبط.

---

## 📁 دليل ملفات المجلد ومسؤولياتها:

| الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`__init__.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/__init__.py) | ملف تهيئة الحزمة وتصدير المكونات الأساسية. |
| [`base.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/base.py) | واجهة إعادة التصدير وضمان التوافقية لجميع الوحدات الخارجية. |
| [`config.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/config.py) | قراءة مسارات المشروع، إعداد السجلات (Logging)، والثوابت ومحول JSON المخصص (`CustomJSONEncoder`). |
| [`connection.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/connection.py) | كلاس `ConnectionManager` لإدارة `MySQLConnectionPool` والـ SQLite Fallback مع مدراء السياق الآمنين (`get_db_connection`). |
| [`tables.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/tables.py) | استعلامات إنشاء وتعديل الجداول (MySQL DDL) مقسمة بشكل موديولار مع البيانات الأولية (Seed Data). |
| [`views_indexes.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/views_indexes.py) | استعلامات الـ Views والـ Indexes الموجهة للأداء العالي وتسريع لوحة التحكم والتقارير. |
| [`sqlite_tables.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/sqlite_tables.py) | استعلامات إنشاء وتعديل جداول وبيانات SQLite المتوافقة والمبسطة. |
| [`sqlite_adapter.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/sqlite_adapter.py) | محول وموائم دوال SQLite للتوافق مع استعلامات PyMySQL والمعاملات. |
| [`schema_initializer.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/schema_initializer.py) | كلاس `SchemaInitializer` لفحص بصمة المخطط وتحديث الجداول وإنشاء المشرف الافتراضي تلقائياً. |
| [`backup_manager.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/backup_manager.py) | كلاس `BackupManager` لتصدير الجداول إلى ملفات CSV و JSON مضغوطة واسترجاعها. |
| [`database.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/database.py) | الكلاس المركزي `Database` كنمط كائن وحيد (Singleton) يربط كافة مكونات الاتصال والتهيئة. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/base/README.md) | دليل توثيق المجلد وهيكل الملفات. |
