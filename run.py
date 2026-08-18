"""
run.py
------
برنامج تشغيل خادم FastAPI عبر Uvicorn مع ميزة إعادة التحميل التلقائي (Auto-Reload).
"""

import uvicorn
from core.config import settings

if __name__ == "__main__":
    print("=" * 70)
    print("🌿 EcoMed - Medical & Pharmaceutical Waste Management Platform Backend")
    print(f"🚀 Server running on: http://{settings.SERVER_HOST}:{settings.SERVER_PORT}")
    print(f"📚 Interactive Swagger Docs: http://127.0.0.1:{settings.SERVER_PORT}/docs")
    print(f"📖 Redoc Documentation: http://127.0.0.1:{settings.SERVER_PORT}/redoc")
    print("=" * 70)

    uvicorn.run(
        "main:app",
        host=settings.SERVER_HOST,
        port=settings.SERVER_PORT,
        reload=settings.DEBUG,
        workers=1,
    )
