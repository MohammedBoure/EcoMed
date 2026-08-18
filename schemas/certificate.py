"""
schemas/certificate.py
----------------------
نماذج Pydantic لشهادات الإتلاف الرسمية والتحقق المشفر عبر QR Code.
"""

from typing import Optional, Any
from pydantic import BaseModel, Field


class CertificateIssueRequest(BaseModel):
    client_id: int
    treatment_batch_id: int
    bsd_id: int
    total_weight_kg: float = Field(..., gt=0, example=24.5)
    waste_description: str = Field(..., example="نفايات حادة ومعدية DASRI تم حرقها في الفرن المزدوج")
    base_verification_url: Optional[str] = "https://ecomed-dz.com/verify"


class CertificateResponse(BaseModel):
    id: int
    certificate_number: str
    client_id: int
    treatment_batch_id: int
    bsd_id: int
    issue_date: Any
    total_weight_kg: float
    waste_description: str
    verification_token: str
    qr_code_payload: str
    inspector_views_count: int
    last_inspected_at: Optional[Any] = None
    status: str
    facility_name: Optional[str] = None
    client_code: Optional[str] = None
    bsd_number: Optional[str] = None
    batch_number: Optional[str] = None
    waste_type_name_ar: Optional[str] = None
    waste_type_name_fr: Optional[str] = None
    created_at: Optional[Any] = None


class CertificateVerifyResponse(BaseModel):
    valid: bool
    certificate: Optional[Any] = None
    message: str
