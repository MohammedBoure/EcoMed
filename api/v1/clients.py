"""
api/v1/clients.py
-----------------
مسارات إدارة المنشآت الصحية (مستشفيات، عيادات، مخابر تحاليل، صيدليات).
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from core.security import get_current_user, require_roles
from database import data_manager
from schemas.client import ClientCreate, ClientUpdate, ClientResponse

router = APIRouter(prefix="/clients", tags=["المنشآت الصحية والعملاء (Clients)"])


@router.get("", summary="جلب قائمة المنشآت الصحية المتعاقدة والمسجلة")
def list_clients(
    facility_type: Optional[str] = None,
    city: Optional[str] = None,
    is_active: Optional[bool] = None,
    search: Optional[str] = None,
    limit: int = Query(default=100, le=500),
    offset: int = Query(default=0, ge=0),
    current_user: dict = Depends(require_roles(["Admin", "PlantManager", "Driver"])),
):
    clients = data_manager.clients.get_all_clients(
        facility_type=facility_type,
        city=city,
        is_active=is_active,
        search=search,
        limit=limit,
        offset=offset,
    )
    return clients


@router.post("", summary="تسجيل منشأة صحية جديدة")
def register_client(
    client_data: ClientCreate,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    client_id = data_manager.clients.add_client(
        facility_name=client_data.facility_name,
        facility_type=client_data.facility_type,
        phone=client_data.phone,
        address=client_data.address,
        city=client_data.city,
        state_wilaya=client_data.state_wilaya,
        director_name=client_data.director_name,
        license_number=client_data.license_number,
        email=client_data.email,
        postal_code=client_data.postal_code,
        gps_lat=client_data.gps_lat,
        gps_lng=client_data.gps_lng,
        tax_id_nif=client_data.tax_id_nif,
        commercial_reg_rc=client_data.commercial_reg_rc,
        article_imposition_ai=client_data.article_imposition_ai,
        notes=client_data.notes,
        client_code=client_data.client_code,
    )
    if not client_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل تسجيل المنشأة")

    data_manager.system_logs.log_event(
        action="CLIENT_REGISTERED",
        resource_type="Client",
        resource_id=client_id,
        user_id=current_user["id"],
        details={"facility_name": client_data.facility_name, "type": client_data.facility_type},
    )
    return {"message": "تم تسجيل المنشأة الصحية بنجاح", "client_id": client_id}


@router.get("/{client_id}", summary="جلب بيانات وتفاصيل منشأة محددة")
def get_client_details(
    client_id: int,
    current_user: dict = Depends(get_current_user),
):
    # المستخدم العادي يرى منشأته فقط، بينما المشرف والسائق يرى الجميع
    if current_user["role"] == "ClientUser" and current_user.get("client_id") != client_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول لبيانات هذه المنشأة")

    client = data_manager.clients.get_client_by_id(client_id)
    if not client:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="المنشأة الصحية غير موجودة")
    return client


@router.put("/{client_id}", summary="تعديل بيانات المنشأة الصحية")
def update_client_info(
    client_id: int,
    client_data: ClientUpdate,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    payload = {k: v for k, v in client_data.dict().items() if v is not None}
    success = data_manager.clients.update_client(client_id, **payload)
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="فشل تحديث بيانات المنشأة")

    data_manager.system_logs.log_event(
        action="CLIENT_UPDATED",
        resource_type="Client",
        resource_id=client_id,
        user_id=current_user["id"],
    )
    return {"message": "تم تحديث بيانات المنشأة بنجاح"}
