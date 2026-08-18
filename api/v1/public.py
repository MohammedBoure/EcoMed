"""
api/v1/public.py
----------------
مسارات الواجهة التعريفية العامة، حاسبة التكاليف، طلب عروض الأسعار (Devis en ligne)،
والتحقق العام من شهادات الإتلاف لمفتشي الصحة والبيئة عبر رمز QR.
"""

from fastapi import APIRouter, HTTPException, Query, status
from database import data_manager
from schemas.public_quote import (
    CostEstimateRequest,
    CostEstimateResponse,
    PublicQuoteCreate,
    PublicQuoteResponse,
)
from schemas.certificate import CertificateVerifyResponse

router = APIRouter(prefix="/public", tags=["الواجهة العامة وطلب التسعيرة (Public Showcase & Verification)"])


@router.post("/calculate-estimate", response_model=CostEstimateResponse, summary="حاسبة التكلفة التقديرية السريعة")
def calculate_quote_estimate(request: CostEstimateRequest):
    """
    حاسبة تفاعلية للعملاء الجدد تتيح تقدير التكاليف الشهرية والسنوية وفق حجم النفايات.
    """
    return data_manager.public_quotes.calculate_estimated_cost(
        facility_type=request.facility_type,
        monthly_kg=request.monthly_kg,
        waste_types=request.waste_types,
    )


@router.post("/request-quote", summary="طلب تسعيرة إلكترونية سريعة (Devis en ligne)")
def submit_public_quote(request: PublicQuoteCreate):
    """
    تقديم طلب عرض سعر للعملاء الجدد (عيادات، صيدليات، مخابر) مع إشعار الإدارة.
    """
    quote_id = data_manager.public_quotes.create_public_quote(
        facility_name=request.facility_name,
        contact_person=request.contact_person,
        phone=request.phone,
        facility_type=request.facility_type,
        estimated_monthly_kg=request.estimated_monthly_kg,
        waste_types_selected=request.waste_types_selected,
        email=request.email,
        city=request.city,
    )
    if not quote_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل إرسال طلب التسعيرة")

    return {"message": "تم استلام طلب التسعيرة بنجاح وسيتم التواصل معكم في أقرب وقت", "quote_id": quote_id}


@router.get("/verify-certificate", response_model=CertificateVerifyResponse, summary="التحقق العام الفوري من شهادة الإتلاف (Inspector QR Scan)")
def verify_certificate_public(
    token: str = Query(..., description="رمز التحقق المشفر الموجود في رمز QR"),
):
    """
    فحص فوري لصحة شهادات الإتلاف والحرق الرسمية، مخصص لمفتشي مديرية البيئة ووزارة الصحة ومسؤولي الجودة.
    """
    cert = data_manager.certificates.verify_certificate_by_token(token)
    if not cert:
        return {
            "valid": False,
            "certificate": None,
            "message": "رمز التحقق غير صالح أو أن الشهادة غير مسجلة في المنظومة الرسمية!",
        }

    return {
        "valid": True,
        "certificate": cert,
        "message": "شهادة الإتلاف رسمية ومعتمدة وموثقة بالكامل في قاعدة البيانات المركزية.",
    }


@router.get("/facility-info", summary="المواصفات الفنية للمحرقة والاعتمادات الرسمية (Public Showcase)")
def get_facility_public_showcase():
    """
    استعراض التراخيص والاعتمادات البيئية والصحية الرسمية والمواصفات التقنية للمحرقة (+1200°C).
    """
    return {
        "facility_name": "منشأة معالجة وحرق النفايات الطبية والصيدلانية - جيجل",
        "official_accreditation": "DEC-ENV-2024-18-0994 (Direction de l'Environnement)",
        "incinerator_tech": {
            "model": "Pyrotec Dual-Chamber High-Temp Medical Incinerator",
            "primary_chamber_temp": "850°C - 950°C (Combustion primaire)",
            "secondary_chamber_temp": "+1200°C (Post-combustion & destruction totale des dioxines)",
            "smoke_filtration": "Système de filtration céramique à haute efficacité (99.8%)",
            "capacity_kg_per_hour": "250 KG/h",
        },
        "coverage_regions": ["ولاية جيجل (جيجل، الطاهير، الميلية)", "ولاية ميلة", "ولاية قسنطينة", "ولاية سكيكدة", "ولاية بجاية"],
        "service_standards": "Bordereau de Suivi Digital (BSD), Certificats QR Cryptés, Pesage Électronique Calibré",
    }
