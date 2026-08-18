"""
main.py
-------
نقطة الانطلاق الرئيسية لخادم FastAPI لمنظومة معالجة وحرق النفايات الطبية والصيدلانية.
مجهز بالكامل للعمل مع قواعد بيانات MySQL عبر مجمّع اتصالات متطور وتكامل سلس مع واجهات React.
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from core.config import settings
from database.base import Database, logger as db_logger
from api import api_v1_router

logger = logging.getLogger("ECOMED_MAIN")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    إدارة دورة حياة التطبيق (Startup & Shutdown):
    - فحص وتهيئة قاعدة بيانات MySQL والمخطط تلقائياً عند الإقلاع.
    """
    logger.info("🚀 Starting EcoMed Waste Management Platform...")
    try:
        # تهيئة قاعدة البيانات والتأكد من وجود الجداول والمشرف
        db = Database()
        logger.info("✅ Database connected and verified successfully.")
    except Exception as e:
        logger.error(f"❌ Database initialization warning on startup: {e}")

    yield

    logger.info("🛑 EcoMed backend shutting down cleanly.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="""
    ## 🌿 المنظومة الرقمية الشاملة لإدارة ومعالجة وحرق النفايات الطبية والصيدلانية
    
    توفر هذه الواجهة البرمجية (RESTful API) الربط المتكامل لجميع أطراف المنظومة:
    * **بوابة العملاء B2B**: للعيادات والمخابر والصيدليات (طلبات الجمع، الأرشيف، شهادات الإتلاف، الفواتير).
    * **تطبيق السائق الميداني**: استمارة التتبع الرقمية (BSD)، ميزان إلكتروني، توقيع إلكتروني لحظي.
    * **لوحة تحكم المنشأة والمحرقة**: إدارة دورات الحرق (+1200°C)، درجات الحرارة، والامتثال البيئي.
    * **بوابة التفتيش والتحقق**: فحص فوري لشهادات الإتلاف عبر رمز QR مشفر لمفتشي البيئة والصحة.
    * **الموقع التعريفي العام**: حاسبة التكاليف وطلب تسعيرة إلكترونية (Devis en ligne).
    """,
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# ── إعداد CORS لتطبيقات React والهواتف المحمولة ──────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# ── تضمين مسارات الإصدار الأول API v1 ──────────────────────────────────────────
app.include_router(api_v1_router, prefix=settings.API_V1_STR)


# ── مسارات الفحص والترحيب ───────────────────────────────────────────────────
@app.get("/", tags=["النظام (System)"], summary="الصفحة الترحيبية وفحص الحالة")
def root():
    return {
        "system": "EcoMed - Medical & Pharmaceutical Waste Management Platform",
        "facility": settings.FACILITY_NAME,
        "region": settings.FACILITY_REGION,
        "version": "2.0.0",
        "status": "Operational",
        "documentation": "/docs",
        "api_v1": settings.API_V1_STR,
    }


@app.get("/health", tags=["النظام (System)"], summary="فحص صحة الخادم والاتصال بقاعدة البيانات")
def health_check():
    db_status = "Connected"
    try:
        db = Database()
        with db.get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT 1")
            cursor.fetchone()
    except Exception as e:
        db_status = f"Disconnected / Error: {e}"

    return {
        "status": "Healthy" if "Connected" in db_status else "Degraded",
        "database": db_status,
        "environment": settings.ENVIRONMENT,
    }


# ── معالج الأخطاء العام لضمان تجربة مستخدم واضحة للواجهات الأمامية ───────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global unhandled exception on {request.url.path}: {exc}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": f"حدث خطأ غير متوقع في الخادم: {str(exc)}"},
    )
