# دليل النشر والتشغيل على الخادم (Server Deployment Module)

يحتوي هذا المجلد على سكربتات وملفات التكوين الخاصة بالنشر التلقائي لمنظومة معالجة النفايات الطبية والصيدلانية على خادم Debian Linux (i686 32-bit).

---

## 📁 دليل ملفات المجلد ومسؤولياتها:

| الملف | الوصف والمسؤولية |
| :--- | :--- |
| [`deploy.sh`](file:///C:/Users/moham/Desktop/New%20folder/deploy/deploy.sh) | سكربت Bash تنفيذي يقوم بتهيئة بيئة بايثون وقاعدة بيانات MariaDB وبناء الواجهة الأمامية وتشغيل الخدمات تلقائياً. |
| [`ecomed-backend.service`](file:///C:/Users/moham/Desktop/New%20folder/deploy/ecomed-backend.service) | وحدة خدمة Systemd لتشغيل ومراقبة خادم FastAPI الخلفي على المنفذ الحر **9010** مع ميزة إعادة التشغيل التلقائي. |
| [`ecomed-frontend.service`](file:///C:/Users/moham/Desktop/New%20folder/deploy/ecomed-frontend.service) | وحدة خدمة Systemd لتشغيل الواجهة الأمامية للـ React على المنفذ الحر **9011**. |
| [`ecomed-apache.conf`](file:///C:/Users/moham/Desktop/New%20folder/deploy/ecomed-apache.conf) | تكوين VirtualHost لخادم Apache2 للعمل كـ Reverse Proxy وتوجيه طلبات الـ API إلى الباك إند بسلاسة. |
| [`README.md`](file:///C:/Users/moham/Desktop/New%20folder/deploy/README.md) | توثيق المجلد وهيكل الملفات. |

---

## 🚀 المنافذ المخصصة على الخادم (Free Server Ports):

- **منفذ الواجهة الخلفية (Backend FastAPI)**: `9010` (أو `8000`)
- **منفذ الواجهة الأمامية (Frontend React)**: `9011` (أو `8080`)
- **قاعدة البيانات (MariaDB / MySQL)**: `3306` (محلية فقط 127.0.0.1)
