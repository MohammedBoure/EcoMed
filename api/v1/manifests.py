"""
api/v1/manifests.py
-------------------
مسارات استمارة التتبع الرقمية (Bordereau de Suivi des Déchets - BSD)
وتسجيل الوزن الميداني والتوقيع الإلكتروني لمسؤولي المخابر والعيادات على شاشات الهواتف.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from core.security import get_current_user, require_roles
from database import data_manager
from schemas.manifest import BSDCreateRequest, BSDResponse

router = APIRouter(prefix="/manifests", tags=["استمارة التتبع الرقمية (BSD Manifests)"])


@router.post("", summary="تسجيل الاستلام الميداني للنفايات الطبية مع التوقيع الإلكتروني والوزن الفعلي (Driver App)")
def record_manifest_pickup(
    manifest_data: BSDCreateRequest,
    current_user: dict = Depends(require_roles(["Driver", "Admin", "PlantManager"])),
):
    """
    يقوم السائق بإدخال الوزن المقاس على الميزان المعاير، وأخذ التوقيع الإلكتروني لمسؤول المخبر/العيادة،
    فتتحول حالة الطلب تلقائياً إلى 'تم الاستلام الميداني' (COLLECTED) ويتم إصدار الـ BSD رقمياً.
    """
    bsd_id = data_manager.manifests.record_field_pickup_bsd(
        pickup_request_id=manifest_data.pickup_request_id,
        client_id=manifest_data.client_id,
        waste_type_id=manifest_data.waste_type_id,
        driver_id=manifest_data.driver_id or current_user["id"],
        vehicle_id=manifest_data.vehicle_id,
        certified_weight_kg=manifest_data.certified_weight_kg,
        containers_count=manifest_data.containers_count,
        client_supervisor_name=manifest_data.client_supervisor_name,
        packaging_type=manifest_data.packaging_type,
        client_signature_data=manifest_data.client_signature_data,
        driver_signature_data=manifest_data.driver_signature_data,
        pickup_gps_lat=manifest_data.pickup_gps_lat,
        pickup_gps_lng=manifest_data.pickup_gps_lng,
        notes=manifest_data.notes,
    )
    if not bsd_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل تسجيل استمارة التتبع BSD")

    data_manager.system_logs.log_event(
        action="BSD_EMITTED",
        resource_type="BordereauSuivi",
        resource_id=bsd_id,
        user_id=current_user["id"],
        details={"client_id": manifest_data.client_id, "weight_kg": manifest_data.certified_weight_kg},
    )
    return {"message": "تم إصدار استمارة التتبع الرقمية BSD وتوثيق الاستلام بنجاح", "bsd_id": bsd_id}


@router.get("/{bsd_id}", summary="جلب تفاصيل استمارة تتبع رقمية محددة")
def get_manifest_details(
    bsd_id: int,
    current_user: dict = Depends(get_current_user),
):
    bsd = data_manager.manifests.get_bsd_by_id(bsd_id)
    if not bsd:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="استمارة التتبع غير موجودة")

    if current_user["role"] == "ClientUser" and current_user.get("client_id") != bsd["client_id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول لهذه الاستمارة")

    return bsd


@router.get("/archive/client/{client_id}", summary="الأرشيف الرقمي غير المحدود لاستمارات التتبع للمخبر/العيادة")
def get_client_bsd_archive_route(
    client_id: int,
    limit: int = Query(default=100, le=500),
    offset: int = Query(default=0, ge=0),
    current_user: dict = Depends(get_current_user),
):
    """
    أرشيف رقمي غير محدود يمكن للمخابر والعيادات الرجوع إليه خلال عمليات التفتيش الدورية دون الحاجة لطباعة أكداس الورق.
    """
    if current_user["role"] == "ClientUser" and current_user.get("client_id") != client_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول لهذا الأرشيف")

    return data_manager.manifests.get_client_bsd_archive(client_id, limit=limit, offset=offset)
