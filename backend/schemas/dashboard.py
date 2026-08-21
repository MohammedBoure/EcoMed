"""
schemas/dashboard.py
--------------------
نماذج Pydantic للوحات التحكم (المدير التنفيذي، السائق الميداني، وبوابة العميل).
"""

from typing import Dict, List, Any
from pydantic import BaseModel


class ExecutiveDashboardResponse(BaseModel):
    overview: Dict[str, Any]
    recent_pickups: List[Any]
    waste_distribution: List[Any]


class DriverRouteDashboardResponse(BaseModel):
    driver_info: Dict[str, Any]
    today_pickups: List[Any]
    completed_pickups: List[Any]


class ClientPortalDashboardResponse(BaseModel):
    client_profile: Dict[str, Any]
    active_convention: Dict[str, Any]
    recent_manifests: List[Any]
    recent_certificates: List[Any]
    account_balance: float
