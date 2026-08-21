# المنظومة الرقمية لمعالجة وحرق النفايات الطبية والصيدلانية (EcoMed Platform)

منظومة متكاملة لإدارة ومعالجة وحرق النفايات الطبية والصيدلانية، مفصولة بشكل كامل ونظيف إلى طبقتين رئيسيتين: **الخادم الخلفي (Backend)** المبني بـ **FastAPI**، و**الواجهة الأمامية (Frontend)** المبنية بـ **React 18 & Vite**، مع وحدة نشر وتشغيل مؤتمتة على خوادم لينكس (**Deploy**).

---

## 📁 هيكل ودليل مجلدات وملفات المشروع (Project Architecture)

| المجلد / الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`backend/`](file:///C:/Users/moham/Desktop/New%20folder/backend/README.md) | مجلد الخادم الخلفي الشامل المبني بـ FastAPI، وقواعد بيانات MySQL / SQLite، وموجهات API، ونماذج Pydantic، وتوليد PDF و QR Code. |
| [`frontend/`](file:///C:/Users/moham/Desktop/New%20folder/frontend/README.md) | مجلد تطبيق الواجهة الأمامية الشامل المبني بـ React 18، Tailwind CSS، Lucide Icons، و Vite. |
| [`deploy/`](file:///C:/Users/moham/Desktop/New%20folder/deploy/README.md) | سكربتات النشر المؤتمت وخدمات Systemd وإعدادات Apache Reverse Proxy للخوادم الإنتاجية. |
| [`UX_IMPROVEMENTS_AND_EXPANSIONS.md`](file:///C:/Users/moham/Desktop/New%20folder/UX_IMPROVEMENTS_AND_EXPANSIONS.md) | **وثيقة المراجعة الشاملة للمشروع، رصد ثغرات تجربة المستخدم (UX/UI)، وتفصيل حالات التحسين والتوسع الاستراتيجية والوظيفية.** |
| [`package.json`](file:///C:/Users/moham/Desktop/New%20folder/package.json) | ملف إعدادات وأوامر NPM للتحكم وتشغيل الواجهة الأمامية والخلفية من الجذر. |
| [`spa_server.py`](file:///C:/Users/moham/Desktop/New%20folder/spa_server.py) | خادم خفيف لتقديم ملفات الواجهة الأمامية المبنية (Production Build) بدعم SPA Routing. |
| [`.gitignore`](file:///C:/Users/moham/Desktop/New%20folder/.gitignore) | الملفات والمجلدات المستثناة من تتبع Git. |
| [`medical_waste_platform_plan.pdf`](file:///C:/Users/moham/Desktop/New%20folder/medical_waste_platform_plan.pdf) | ملف الـ PDF المرجعي الأصلي لخطة المنظومة الرقمية. |
| [`text.txt`](file:///C:/Users/moham/Desktop/New%20folder/text.txt) | المسودة والمتطلبات الوظيفية الشاملة للمنظومة. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/README.md) | دليل توثيق المشروع وهيكلة المجلد الرئيسي. |

---

## 🚀 كيفية تشغيل المنظومة (Quick Start)

### 1. تشغيل الخادم الخلفي (Backend Server)
```bash
# الانتقال لمجلد الباك إند
cd backend

# تثبيت الحزم
pip install -r requirements.txt

# تشغيل الخادم
python run.py
```
- **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

### 2. تشغيل الواجهة الأمامية (React Frontend)
يمكنك التشغيل مباشرة من المجلد الرئيسي أو من داخل مجلد `frontend`:
```bash
# من المجلد الرئيسي مباشرة:
npm run dev

# أو من داخل مجلد frontend:
cd frontend
npm run dev
```
- **رابط الواجهة الأمامية**: [http://localhost:5173](http://localhost:5173)

---

## 🛡️ الحساب الافتراضي للمدير العام (Default Admin Account)
- **Username**: `admin`
- **Password**: `admin123`
- **Role**: `Admin` (صلاحيات كاملة لكافة أقسام النظام)
