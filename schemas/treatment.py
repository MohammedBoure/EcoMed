"""
schemas/treatment.py
--------------------
نماذج Pydantic لدفعات الحرق والمعالجة ودرجات حرارة الأفران (+1200°C).
"""

from typing import Optional, List, Any
from pydantic import BaseModel, Field


class TreatmentBatchStartRequest(BaseModel):
    total_waste_weight_kg: float = Field(..., gt=0, example=350.0)
    bsd_ids: List[int] = Field(..., min_items=1)
    incinerator_unit: str = Field(default="Pyrotec Dual-Chamber (+1200°C)")
    primary_temp: float = Field(default=850.0, example=860.0)
    secondary_temp: float = Field(default=1220.0, example=1230.0)
    compliance_notes: Optional[str] = None


class TreatmentBatchCompleteRequest(BaseModel):
    bottom_ash_weight_kg: float = Field(..., ge=0, example=12.5)
    fuel_consumed_liters: float = Field(..., ge=0, example=45.0)
    final_primary_temp: Optional[float] = None
    final_secondary_temp: Optional[float] = None
    compliance_notes: Optional[str] = None


class TempLogRequest(BaseModel):
    primary_temp: float = Field(..., example=870.5)
    secondary_temp: float = Field(..., example=1225.0)
    oxygen_level: float = Field(default=6.5, example=6.8)
    smoke_pressure: float = Field(default=1.2, example=1.15)


class TreatmentBatchResponse(BaseModel):
    id: int
    batch_number: str
    operator_id: int
    incinerator_unit: str
    start_time: Any
    end_time: Optional[Any] = None
    primary_chamber_avg_temp: Optional[float] = None
    secondary_chamber_avg_temp: Optional[float] = None
    total_waste_weight_kg: float
    bottom_ash_weight_kg: Optional[float] = None
    fuel_consumed_liters: Optional[float] = None
    status: str
    compliance_notes: Optional[str] = None
    operator_name: Optional[str] = None
    manifests_count: Optional[int] = None
    manifests: Optional[List[Any]] = None
    temp_logs: Optional[List[Any]] = None
    created_at: Optional[Any] = None
