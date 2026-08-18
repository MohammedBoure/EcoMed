"""
schemas/manifest.py
-------------------
نماذج Pydantic لاستمارة التتبع الرقمية (Bordereau de Suivi des Déchets - BSD).
"""

from typing import Optional, Any
from pydantic import BaseModel, Field


class BSDCreateRequest(BaseModel):
    pickup_request_id: int
    client_id: int
    waste_type_id: int
    driver_id: int
    vehicle_id: int
    certified_weight_kg: float = Field(..., gt=0, example=18.5)
    containers_count: int = Field(default=1, ge=1, example=2)
    client_supervisor_name: str = Field(..., example="د. فاروق حداد")
    packaging_type: str = Field(default="YELLOW_BOX", example="YELLOW_BOX")
    client_signature_data: Optional[str] = None
    driver_signature_data: Optional[str] = None
    pickup_gps_lat: Optional[float] = None
    pickup_gps_lng: Optional[float] = None
    notes: Optional[str] = None


class BSDResponse(BaseModel):
    id: int
    bsd_number: str
    pickup_request_id: int
    client_id: int
    waste_type_id: int
    driver_id: int
    vehicle_id: int
    pickup_datetime: Any
    certified_weight_kg: float
    containers_count: int
    packaging_type: str
    client_supervisor_name: str
    status: str
    facility_name: Optional[str] = None
    client_code: Optional[str] = None
    client_city: Optional[str] = None
    waste_type_name_ar: Optional[str] = None
    waste_type_name_fr: Optional[str] = None
    hazard_level: Optional[str] = None
    driver_name: Optional[str] = None
    vehicle_plate: Optional[str] = None
    certificate_id: Optional[int] = None
    certificate_number: Optional[str] = None
    created_at: Optional[Any] = None
