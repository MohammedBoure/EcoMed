# المنظومة الرقمية لمعالجة وحرق النفايات الطبية والصيدلانية (EcoMed Backend Platform)

خادم خلفي عالي الأداء وقابل للتوسع مبني بلغة **Python** وإطار عمل **FastAPI** ومربوط بقواعد بيانات **MySQL** عبر مجمّع اتصالات متقدم (Connection Pool)، مصمم وفق المعايير البيئية والصحية ومجهز بالكامل للربط المستقبلي مع واجهات **React**.

---

## 📁 هيكل ودليل ملفات ومجلدات المشروع (Directory Structure & File Descriptions)

| المجلد / الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`main.py`](file:///C:/Users/moham/Desktop/New%20folder/main.py) | نقطة الانطلاق الرئيسية لخادم FastAPI، إعدادات CORS، وإدارة دورة الحياة (Lifespan). |
| [`run.py`](file:///C:/Users/moham/Desktop/New%20folder/run.py) | برنامج تشغيل الخادم عبر Uvicorn مع ميزة إعادة التحميل التلقائي (Live Reload). |
| [`requirements.txt`](file:///C:/Users/moham/Desktop/New%20folder/requirements.txt) | قائمة حزم واعتماديات بايثون المطلوبة للمشروع. |
| [`.env`](file:///C:/Users/moham/Desktop/New%20folder/.env) | متغيرات البيئة وإعدادات الاتصال بقاعدة بيانات MySQL ومفاتيح تشفير JWT. |
| [`.env.example`](file:///C:/Users/moham/Desktop/New%20folder/.env.example) | نموذج قالب متغيرات البيئة. |
| [`.gitignore`](file:///C:/Users/moham/Desktop/New%20folder/.gitignore) | الملفات والمجلدات المستثناة من تتبع Git. |
| [`core/`](file:///C:/Users/moham/Desktop/New%20folder/core/README.md) | إعدادات التطبيق العامة، إدارة التوثيق والأمان (JWT / RBAC). |
| [`database/`](file:///C:/Users/moham/Desktop/New%20folder/database/README.md) | طبقة مدراء قواعد البيانات (Data Managers) والتحميل الكسول. |
| [`database/base/`](file:///C:/Users/moham/Desktop/New%20folder/database/base/README.md) | طبقة الاتصال الأساسية، الـ Connection Pool، وهياكل الجداول (DDL) وفحص البصمة. |
| [`schemas/`](file:///C:/Users/moham/Desktop/New%20folder/schemas/README.md) | نماذج تدقيق البيانات (Pydantic Request & Response Schemas). |
| [`api/`](file:///C:/Users/moham/Desktop/New%20folder/api/README.md) | موجهات واجهات برمجة التطبيقات (API Routers). |
| [`utils/`](file:///C:/Users/moham/Desktop/New%20folder/utils/README.md) | أدوات توليد رموز الاستجابة السريعة (QR Code) وتصدير مستندات PDF. |
| [`text.txt`](file:///C:/Users/moham/Desktop/New%20folder/text.txt) | المسودة والمتطلبات الوظيفية الشاملة للمنظومة. |
| [`medical_waste_platform_plan.pdf`](file:///C:/Users/moham/Desktop/New%20folder/medical_waste_platform_plan.pdf) | ملف الـ PDF الأصلي لخطة المنظومة الرقمية. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/README.md) | دليل توثيق المشروع وهيكلة المجلد الرئيسي. |

---

## 🚀 كيفية تشغيل الخادم والواجهات التفاعلية

### 1. تثبيت الاعتماديات (Dependencies)
```bash
pip install -r requirements.txt
```

### 2. تشغيل الخادم (Start Development Server)
```bash
python run.py
# أو
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. التوثيق التفاعلي للـ API (Interactive API Docs)
- **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

---

## 🛡️ الحساب الافتراضي للمدير العام (Default Admin Account)
- **Username**: `admin`
- **Password**: `admin123`
- **Role**: `Admin` (صلاحيات كاملة لكافة أقسام النظام)
