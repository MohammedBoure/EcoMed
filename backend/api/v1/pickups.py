"""
api/v1/pickups.py
-----------------
مسارات إدارة طلبات جمع النفايات وجدولتها وإسنادها للسائقين وتحديث حالاتها.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from core.security import get_current_user, require_roles
from database import data_manager
from schemas.pickup import (
    PickupRequestCreate,
    PickupAssignDriverRequest,
    PickupStatusUpdateRequest,
    PickupResponse,
)

router = APIRouter(prefix="/pickups", tags=["طلبات الجمع واللوجستيات (Pickups)"])


@router.get("", summary="جلب قائمة طلبات الجمع مع الفلترة")
def list_pickups(
    client_id: Optional[int] = None,
    driver_id: Optional[int] = None,
    status: Optional[str] = None,
    scheduled_date: Optional[str] = None,
    limit: int = Query(default=100, le=500),
    offset: int = Query(default=0, ge=0),
    current_user: dict = Depends(get_current_user),
):
    # تقييد العميل برؤية طلباته فقط
    if current_user["role"] == "ClientUser":
        client_id = current_user.get("client_id")
    elif current_user["role"] == "Driver":
        driver_id = current_user["id"]

    pickups = data_manager.pickups.get_all_pickups(
        client_id=client_id,
        driver_id=driver_id,
        status=status,
        scheduled_date=scheduled_date,
        limit=limit,
        offset=offset,
    )
    return pickups


@router.post("", summary="تقديم طلب جمع نفايات طبية (من العميل أو الإدارة)")
def create_pickup_request(
    pickup_data: PickupRequestCreate,
    current_user: dict = Depends(get_current_user),
):
    target_client_id = pickup_data.client_id
    if current_user["role"] == "ClientUser":
        target_client_id = current_user.get("client_id")
        if not target_client_id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="حسابك غير مرتبط بأي منشأة صحية")

    req_id = data_manager.pickups.create_pickup_request(
        client_id=target_client_id,
        scheduled_date=pickup_data.scheduled_date,
        waste_types_summary=pickup_data.waste_types_summary,
        estimated_containers_count=pickup_data.estimated_containers_count,
        estimated_weight_kg=pickup_data.estimated_weight_kg,
        urgency=pickup_data.urgency,
        time_slot=pickup_data.time_slot,
        client_notes=pickup_data.client_notes,
        convention_id=pickup_data.convention_id,
        created_by_user_id=current_user["id"],
    )
    if not req_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل إنشاء طلب الجمع")

    data_manager.system_logs.log_event(
        action="PICKUP_REQUESTED",
        resource_type="PickupRequest",
        resource_id=req_id,
        user_id=current_user["id"],
        details={"client_id": target_client_id, "weight": pickup_data.estimated_weight_kg},
    )
    return {"message": "تم تقديم طلب الجمع بنجاح", "pickup_request_id": req_id}


@router.get("/{request_id}", summary="جلب تفاصيل طلب جمع محدد")
def get_pickup_details(
    request_id: int,
    current_user: dict = Depends(get_current_user),
):
    pickup = data_manager.pickups.get_pickup_by_id(request_id)
    if not pickup:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="طلب الجمع غير موجود")

    if current_user["role"] == "ClientUser" and current_user.get("client_id") != pickup["client_id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول لهذا الطلب")

    return pickup


@router.post("/{request_id}/assign", summary="إسناد سائق وشاحنة وتحديد موعد الإرسال (للمشرفين)")
def assign_driver_and_truck(
    request_id: int,
    assign_data: PickupAssignDriverRequest,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    success = data_manager.pickups.assign_driver_and_vehicle(
        request_id=request_id,
        driver_id=assign_data.driver_id,
        vehicle_id=assign_data.vehicle_id,
        scheduled_date=assign_data.scheduled_date,
    )
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="فشل إسناد السائق للطلب")

    data_manager.system_logs.log_event(
        action="PICKUP_DISPATCHED",
        resource_type="PickupRequest",
        resource_id=request_id,
        user_id=current_user["id"],
        details={"driver_id": assign_data.driver_id, "vehicle_id": assign_data.vehicle_id},
    )
    return {"message": "تم إسناد الشاحنة والسائق بنجاح وتحديث الحالة إلى قيد إرسال الشاحنة"}


@router.put("/{request_id}/status", summary="تحديث حالة طلب الجمع")
def update_pickup_status_route(
    request_id: int,
    status_data: PickupStatusUpdateRequest,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager", "Driver"])),
):
    success = data_manager.pickups.update_pickup_status(
        request_id=request_id,
        status=status_data.status,
        actual_weight_kg=status_data.actual_weight_kg,
    )
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="فشل تحديث حالة الطلب")
    return {"message": "تم تحديث حالة طلب الجمع بنجاح"}
