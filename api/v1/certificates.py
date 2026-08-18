"""
api/v1/certificates.py
----------------------
مسارات إصدار شهادات الإتلاف والحرق الرسمية، التحقق بالرمز المشفر، وتنزيل ملفات الـ PDF.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from core.security import get_current_user, require_roles
from database import data_manager
from utils.pdf_generator import generate_certificate_pdf
from schemas.certificate import (
    CertificateIssueRequest,
    CertificateResponse,
    CertificateVerifyResponse,
)

router = APIRouter(prefix="/certificates", tags=["شهادات الإتلاف والتحقق (Certificates)"])


@router.post("", summary="إصدار شهادة إتلاف وحرق رسمية مع رمز QR مشفر")
def issue_destruction_certificate(
    cert_data: CertificateIssueRequest,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    cert_id = data_manager.certificates.issue_certificate(
        client_id=cert_data.client_id,
        treatment_batch_id=cert_data.treatment_batch_id,
        bsd_id=cert_data.bsd_id,
        total_weight_kg=cert_data.total_weight_kg,
        waste_description=cert_data.waste_description,
        issued_by_user_id=current_user["id"],
        base_verification_url=cert_data.base_verification_url or "https://ecomed-dz.com/verify",
    )
    if not cert_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل إصدار شهادة الإتلاف")

    data_manager.system_logs.log_event(
        action="CERTIFICATE_ISSUED",
        resource_type="DestructionCertificate",
        resource_id=cert_id,
        user_id=current_user["id"],
        details={"client_id": cert_data.client_id, "weight_kg": cert_data.total_weight_kg},
    )
    return {"message": "تم إصدار شهادة الإتلاف الرسمية بنجاح", "certificate_id": cert_id}


@router.get("/{cert_id}", summary="جلب بيانات شهادة الإتلاف")
def get_certificate_details(
    cert_id: int,
    current_user: dict = Depends(get_current_user),
):
    cert = data_manager.certificates.get_certificate_by_id(cert_id)
    if not cert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="شهادة الإتلاف غير موجودة")

    if current_user["role"] == "ClientUser" and current_user.get("client_id") != cert["client_id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول لهذه الشهادة")

    return cert


@router.get("/{cert_id}/pdf", summary="تحميل شهادة الإتلاف كملف PDF عالي الجودة مع رمز QR والختم")
def download_certificate_pdf(
    cert_id: int,
    current_user: dict = Depends(get_current_user),
):
    cert = data_manager.certificates.get_certificate_by_id(cert_id)
    if not cert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="الشهادة غير موجودة")

    if current_user["role"] == "ClientUser" and current_user.get("client_id") != cert["client_id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول")

    pdf_bytes = generate_certificate_pdf(cert)
    filename = f"Certificat_Incinération_{cert.get('certificate_number', cert_id)}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@router.get("/client/{client_id}", summary="الأرشيف الرقمي لشهادات الإتلاف للمنشأة الصحية")
def get_client_certificates_archive(
    client_id: int,
    limit: int = Query(default=100, le=500),
    offset: int = Query(default=0, ge=0),
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] == "ClientUser" and current_user.get("client_id") != client_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول")

    return data_manager.certificates.get_client_certificates(client_id, limit=limit, offset=offset)
