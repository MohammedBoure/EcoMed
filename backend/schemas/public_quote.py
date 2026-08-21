"""
schemas/public_quote.py
-----------------------
نماذج Pydantic لحاسبة التكاليف وطلبات عروض الأسعار الإلكترونية السريعة (Devis en ligne).
"""

from typing import List, Optional, Any
from pydantic import BaseModel, EmailStr, Field


class CostEstimateRequest(BaseModel):
    facility_type: str = Field(..., example="CLINIC")
    monthly_kg: float = Field(..., gt=0, example=50.0)
    waste_types: List[str] = Field(default_factory=lambda: ["DASRI_INFECTIOUS", "DASRI_SHARPS"])


class CostEstimateResponse(BaseModel):
    facility_type: str
    monthly_kg: float
    recommended_rate_per_kg: float
    estimated_monthly_cost_dzd: float
    estimated_annual_cost_dzd: float
    currency: str = "DZD"


class PublicQuoteCreate(BaseModel):
    facility_name: str = Field(..., example="عيادة الشفاء للجراحة العامة")
    contact_person: str = Field(..., example="د. كريم بوجمعة")
    phone: str = Field(..., example="0550 12 34 56")
    facility_type: str = Field(default="CLINIC", example="CLINIC")
    estimated_monthly_kg: float = Field(..., gt=0, example=40.0)
    waste_types_selected: List[str] = Field(..., min_items=1)
    email: Optional[EmailStr] = None
    city: str = Field(default="Jijel", example="Jijel")


class PublicQuoteResponse(BaseModel):
    id: int
    quote_number: str
    facility_name: str
    contact_person: str
    phone: str
    email: Optional[str] = None
    facility_type: str
    city: str
    estimated_monthly_kg: float
    waste_types_selected: Any
    calculated_monthly_cost: float
    status: str
    created_at: Optional[Any] = None
