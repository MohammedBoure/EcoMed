"""
schemas/client.py
-----------------
نماذج Pydantic للمنشآت الصحية (مستشفيات، عيادات، مخابر، صيدليات).
"""

from typing import Optional, Any
from pydantic import BaseModel, EmailStr, Field


class ClientCreate(BaseModel):
    facility_name: str = Field(..., example="مخبر التحاليل الطبية ابن سينا")
    facility_type: str = Field(..., example="LABORATORY")
    phone: str = Field(..., example="034 47 12 34")
    address: str = Field(..., example="حي الفرسان، جيجل")
    city: str = Field(default="Jijel", example="Jijel")
    state_wilaya: str = Field(default="Jijel", example="Jijel")
    director_name: Optional[str] = Field(None, example="د. محمد بوعلي")
    license_number: Optional[str] = Field(None, example="AGR-MSPRH-18-0442")
    email: Optional[EmailStr] = Field(None, example="contact@lab-ibnsina.dz")
    postal_code: Optional[str] = None
    gps_lat: Optional[float] = None
    gps_lng: Optional[float] = None
    tax_id_nif: Optional[str] = None
    commercial_reg_rc: Optional[str] = None
    article_imposition_ai: Optional[str] = None
    notes: Optional[str] = None
    client_code: Optional[str] = None


class ClientUpdate(BaseModel):
    facility_name: Optional[str] = None
    facility_type: Optional[str] = None
    director_name: Optional[str] = None
    license_number: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state_wilaya: Optional[str] = None
    postal_code: Optional[str] = None
    gps_lat: Optional[float] = None
    gps_lng: Optional[float] = None
    tax_id_nif: Optional[str] = None
    commercial_reg_rc: Optional[str] = None
    article_imposition_ai: Optional[str] = None
    is_active: Optional[bool] = None
    notes: Optional[str] = None


class ClientResponse(BaseModel):
    id: int
    client_code: str
    facility_name: str
    facility_type: str
    director_name: Optional[str] = None
    license_number: Optional[str] = None
    phone: str
    email: Optional[str] = None
    address: str
    city: str
    state_wilaya: str
    postal_code: Optional[str] = None
    gps_lat: Optional[float] = None
    gps_lng: Optional[float] = None
    tax_id_nif: Optional[str] = None
    commercial_reg_rc: Optional[str] = None
    account_balance: float
    is_active: bool
    notes: Optional[str] = None
    created_at: Optional[Any] = None
    updated_at: Optional[Any] = None
    total_pickups: Optional[int] = None
    total_waste_kg: Optional[float] = None
    total_certificates: Optional[int] = None
    convention_number: Optional[str] = None
    convention_status: Optional[str] = None
    convention_end_date: Optional[Any] = None
