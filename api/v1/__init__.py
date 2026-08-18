"""
api/v1/__init__.py
------------------
تجميع وتصدير كافة موجهات الـ API (Routers) للإصدار الأول v1.
"""

from fastapi import APIRouter
from .auth import router as auth_router
from .users import router as users_router
from .clients import router as clients_router
from .conventions import router as conventions_router
from .pickups import router as pickups_router
from .manifests import router as manifests_router
from .treatment import router as treatment_router
from .certificates import router as certificates_router
from .invoices import router as invoices_router
from .dashboard import router as dashboard_router
from .public import router as public_router
from .reports import router as reports_router

api_v1_router = APIRouter()

api_v1_router.include_router(auth_router)
api_v1_router.include_router(users_router)
api_v1_router.include_router(clients_router)
api_v1_router.include_router(conventions_router)
api_v1_router.include_router(pickups_router)
api_v1_router.include_router(manifests_router)
api_v1_router.include_router(treatment_router)
api_v1_router.include_router(certificates_router)
api_v1_router.include_router(invoices_router)
api_v1_router.include_router(dashboard_router)
api_v1_router.include_router(public_router)
api_v1_router.include_router(reports_router)

__all__ = ["api_v1_router"]
