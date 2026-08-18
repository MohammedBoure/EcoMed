"""
database/base/config.py
-----------------------
إعدادات وثوابت طبقة قاعدة البيانات ومعالجة المسارات والترميز المخصص.
"""

import os
import json
import logging
from decimal import Decimal
from datetime import date, datetime, timedelta
from pathlib import Path
from dotenv import load_dotenv

# إعداد المسجل الموحد لقاعدة البيانات
logger = logging.getLogger("ECOMED_DB")
if not logger.handlers:
    handler = logging.StreamHandler()
    formatter = logging.Formatter(
        "[%(asctime)s] [%(levelname)s] [%(name)s]: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )
    handler.setFormatter(formatter)
    logger.addHandler(handler)
    logger.setLevel(logging.INFO)


def get_external_path(relative_path: str = "") -> str:
    """
    إرجاع المسار المطلق للملفات بالنسبة لجذر المشروع.
    يعمل بشكل صحيح مع كل من التطوير والإنتاج.
    """
    base_dir = Path(__file__).resolve().parent.parent.parent
    if not relative_path:
        return str(base_dir)
    return str(base_dir / relative_path)


# تحميل متغيرات البيئة من ملف .env
env_file_path = get_external_path(".env")
if os.path.exists(env_file_path):
    load_dotenv(env_file_path)
else:
    load_dotenv()

# ثوابت النظام
HARD_RESET_PASSWORD = os.getenv("HARD_RESET_PASSWORD", "hard_reset_ecomed_2026")
DEFAULT_ADMIN_USERNAME = os.getenv("DEFAULT_ADMIN_USERNAME", "admin")
DEFAULT_ADMIN_PASSWORD = os.getenv("DEFAULT_ADMIN_PASSWORD", "admin123")
DEFAULT_ADMIN_EMAIL = os.getenv("DEFAULT_ADMIN_EMAIL", "admin@ecomed-dz.com")
ARCHIVE_VIEW_FLAG_FILE = get_external_path("archive_mode.flag")

# ترتيب استيراد وتصدير الجداول لضمان سلامة المفاتيح الأجنبية
TABLE_IMPORT_ORDER = [
    "AppMetadata",
    "Users",
    "UserSessions",
    "AuditLogs",
    "WasteTypes",
    "PricingPlans",
    "Vehicles",
    "Clients",
    "ClientLocations",
    "ClientContacts",
    "Conventions",
    "ConventionPricingRules",
    "ConventionRenewalAlerts",
    "PickupRequests",
    "PickupRoutes",
    "PickupRouteStops",
    "BordereauxSuivi",
    "TreatmentBatches",
    "ChamberTemperatureLogs",
    "DestructionCertificates",
    "Invoices",
    "InvoiceItems",
    "Payments",
    "ClientLedger",
    "PublicQuotes",
    "PublicInquiries",
]


class CustomJSONEncoder(json.JSONEncoder):
    """
    مُشفّر JSON مخصص لتحويل كائنات التاريخ والوقت والـ Decimal تلقائياً.
    """
    def default(self, obj):
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        if isinstance(obj, Decimal):
            return float(obj)
        if isinstance(obj, timedelta):
            return str(obj)
        if isinstance(obj, bytes):
            return obj.decode("utf-8", errors="replace")
        return super().default(obj)
