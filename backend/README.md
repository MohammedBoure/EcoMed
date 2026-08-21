# الخادم الخلفي لمنظومة معالجة النفايات الطبية (EcoMed Backend)

خادم خلفي عالي الأداء مبني بلغة **Python** وإطار عمل **FastAPI** ومربوط بقواعد بيانات **MySQL** / **SQLite** عبر مجمّع اتصالات متطور (Connection Pool)، مصمم وفق المعايير البيئية والصحية ومجهز بالكامل للربط مع واجهات **React**.

---

## 📁 هيكل ودليل ملفات ومجلدات الخادم الخلفي (Backend Structure)

| المجلد / الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`main.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/main.py) | نقطة الانطلاق الرئيسية لخادم FastAPI، إعدادات CORS، وإدارة دورة الحياة (Lifespan). |
| [`run.py`](file:///C:/Users/moham/Desktop/New%20folder/backend/run.py) | برنامج تشغيل الخادم عبر Uvicorn مع ميزة إعادة التحميل التلقائي (Auto-Reload). |
| [`requirements.txt`](file:///C:/Users/moham/Desktop/New%20folder/backend/requirements.txt) | قائمة حزم واعتماديات بايثون المطلوبة للباك إند (FastAPI, Uvicorn, PyMySQL, ReportLab, وغيرها). |
| [`.env`](file:///C:/Users/moham/Desktop/New%20folder/backend/.env) | متغيرات البيئة وإعدادات الاتصال بقاعدة البيانات ومفاتيح تشفير JWT (محلي وغير متتبع). |
| [`.env.example`](file:///C:/Users/moham/Desktop/New%20folder/backend/.env.example) | نموذج قالب متغيرات البيئة التوضيحي. |
| [`api/`](file:///C:/Users/moham/Desktop/New%20folder/backend/api/README.md) | موجهات واجهات برمجة التطبيقات (API Routers & Endpoints). |
| [`core/`](file:///C:/Users/moham/Desktop/New%20folder/backend/core/README.md) | إعدادات التطبيق العامة، إدارة التوثيق والأمان (JWT / RBAC). |
| [`database/`](file:///C:/Users/moham/Desktop/New%20folder/backend/database/README.md) | طبقة مدراء قواعد البيانات (Data Managers) والخدمات الفرعية. |
| [`schemas/`](file:///C:/Users/moham/Desktop/New%20folder/backend/schemas/README.md) | نماذج تدقيق البيانات (Pydantic Request & Response Schemas). |
| [`utils/`](file:///C:/Users/moham/Desktop/New%20folder/backend/utils/README.md) | أدوات توليد رموز الاستجابة السريعة (QR Code) وتصدير مستندات PDF. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/backend/README.md) | هذا الملف التوثيقي لمجلد الباك إند. |

---

## 🚀 كيفية تشغيل الخادم الخلفي (Running Backend)

### 1. تثبيت الحزم والمتطلبات:
```bash
cd backend
pip install -r requirements.txt
```

### 2. تشغيل الخادم:
```bash
python run.py
```
أو عبر uvicorn مباشرة:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. روابط التوثيق التفاعلية (API Documentation):
- **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)
- **فحص الصحة (Health Check)**: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)

---

## 🛡️ بيانات الدخول الافتراضية للتجربة:
- **المشرف العام (Admin)**: `admin` / `admin123`
- **السائق الميداني (Driver)**: `driver1` / `driver123`
- **المنشأة الصحية (Client)**: `clinic1` / `clinic123`
