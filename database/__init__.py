"""
database/__init__.py
--------------------
نقطة الوصول المركزية والربط الديناميكي لكافة مدراء قاعدة البيانات (Data Managers).
توفر التحميل الكسول (Lazy Loading) للمدراء عند أول طلب لتقليل استهلاك الذاكرة وزيادة السرعة.
"""

from importlib import import_module
from contextvars import ContextVar
from typing import Optional

from .base import Database

active_user_id = ContextVar("active_user_id", default=None)

_MANAGER_EXPORTS = {
    "UserManager": ("user_manager", "UserManager"),
    "ClientManager": ("client_manager", "ClientManager"),
    "ConventionManager": ("convention_manager", "ConventionManager"),
    "PickupManager": ("pickup_manager", "PickupManager"),
    "ManifestBSDManager": ("manifest_bsd_manager", "ManifestBSDManager"),
    "TreatmentManager": ("treatment_manager", "TreatmentManager"),
    "CertificateManager": ("certificate_manager", "CertificateManager"),
    "InvoiceManager": ("invoice_manager", "InvoiceManager"),
    "PublicQuoteManager": ("public_quote_manager", "PublicQuoteManager"),
    "ReportsManager": ("reports_manager", "ReportsManager"),
    "SystemLogManager": ("system_log_manager", "SystemLogManager"),
}

_MANAGER_ATTRS = {
    "users": "UserManager",
    "clients": "ClientManager",
    "conventions": "ConventionManager",
    "pickups": "PickupManager",
    "manifests": "ManifestBSDManager",
    "treatment": "TreatmentManager",
    "certificates": "CertificateManager",
    "invoices": "InvoiceManager",
    "public_quotes": "PublicQuoteManager",
    "reports": "ReportsManager",
    "system_logs": "SystemLogManager",
}


def _load_export(export_name: str):
    module_name, attr_name = _MANAGER_EXPORTS[export_name]
    value = getattr(import_module(f"{__name__}.{module_name}"), attr_name)
    globals()[export_name] = value
    return value


def __getattr__(name: str):
    if name in _MANAGER_EXPORTS:
        return _load_export(name)
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")


class EcoMedDataManager:
    """
    نقطة الدخول والتحكم المركزية لجميع مدراء العمليات في النظام.
    يتم إنشاء كائنات المدراء وقاعدة البيانات فقط عند أول استدعاء وحفظها داخل النسخة الحالية.
    """

    def __init__(self, db_instance: Optional[Database] = None):
        self._db_instance = db_instance

    @property
    def db(self) -> Database:
        if self._db_instance is None:
            self._db_instance = Database()
        return self._db_instance

    def __getattr__(self, name: str):
        manager_export = _MANAGER_ATTRS.get(name)
        if manager_export is None:
            raise AttributeError(f"{type(self).__name__!r} object has no attribute {name!r}")

        manager_cls = _load_export(manager_export)
        manager = manager_cls(self.db)
        setattr(self, name, manager)
        return manager


# توفير كائن عام افتراضي لتسهيل الاستيراد في FastAPI
data_manager = EcoMedDataManager()

__all__ = [
    "Database",
    "EcoMedDataManager",
    "data_manager",
    "active_user_id",
    *_MANAGER_EXPORTS,
]
