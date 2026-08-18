"""
schemas/pickup.py
-----------------
نماذج Pydantic لطلبات جمع النفايات وتعيين السائقين ومسارات النقل.
"""

from typing import Optional, Any
from pydantic import BaseModel, Field


class PickupRequestCreate(BaseModel):
    client_id: int
    scheduled_date: Optional[str] = Field(None, example="2026-08-20")
    urgency: str = Field(default="NORMAL", example="NORMAL")
    time_slot: str = Field(default="Morning (08:00 - 12:00)")
    waste_types_summary: Optional[str] = Field(None, example="نفايات حادية + أكياس صفراء DASRI")
    estimated_containers_count: int = Field(default=1, example=3)
    estimated_weight_kg: float = Field(default=10.0, example=25.5)
    client_notes: Optional[str] = None
    convention_id: Optional[int] = None


class PickupAssignDriverRequest(BaseModel):
    driver_id: int
    vehicle_id: int
    scheduled_date: Optional[str] = None


class PickupStatusUpdateRequest(BaseModel):
    status: str
    actual_weight_kg: Optional[float] = None


class PickupResponse(BaseModel):
    id: int
    request_number: str
    client_id: int
    convention_id: Optional[int] = None
    status: str
    urgency: str
    scheduled_date: Optional[Any] = None
    time_slot: Optional[str] = None
    waste_types_summary: Optional[str] = None
    estimated_containers_count: int
    estimated_weight_kg: float
    actual_weight_kg: Optional[float] = None
    assigned_driver_id: Optional[int] = None
    assigned_vehicle_id: Optional[int] = None
    facility_name: Optional[str] = None
    client_code: Optional[str] = None
    client_phone: Optional[str] = None
    client_city: Optional[str] = None
    driver_name: Optional[str] = None
    vehicle_plate: Optional[str] = None
    bsd_id: Optional[int] = None
    bsd_number: Optional[str] = None
    created_at: Optional[Any] = None
