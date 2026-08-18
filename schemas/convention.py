"""
schemas/convention.py
---------------------
نماذج Pydantic للاتفاقيات والعقود السنوية وتنبيهات التجديد.
"""

from typing import Optional, Any
from pydantic import BaseModel, Field


class ConventionCreate(BaseModel):
    client_id: int
    start_date: str = Field(..., example="2026-01-01")
    end_date: str = Field(..., example="2026-12-31")
    pricing_plan_id: Optional[int] = None
    fixed_annual_fee: float = Field(default=0.0, example=35000.0)
    default_rate_per_kg: float = Field(default=150.0, example=150.0)
    terms_and_conditions: Optional[str] = None
    auto_renew: bool = True


class ConventionUpdate(BaseModel):
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    status: Optional[str] = None
    pricing_plan_id: Optional[int] = None
    fixed_annual_fee: Optional[float] = None
    default_rate_per_kg: Optional[float] = None
    terms_and_conditions: Optional[str] = None
    auto_renew: Optional[bool] = None


class ConventionResponse(BaseModel):
    id: int
    convention_number: str
    client_id: int
    start_date: Any
    end_date: Any
    status: str
    pricing_plan_id: Optional[int] = None
    fixed_annual_fee: float
    default_rate_per_kg: float
    terms_and_conditions: Optional[str] = None
    auto_renew: bool
    facility_name: Optional[str] = None
    client_code: Optional[str] = None
    pricing_plan_name_ar: Optional[str] = None
    days_remaining: Optional[int] = None
    created_at: Optional[Any] = None
