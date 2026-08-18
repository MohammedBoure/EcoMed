"""
api/v1/conventions.py
---------------------
مسارات إدارة الاتفاقيات والعقود السنوية وتنبيهات التجديد قبل انتهاء الصلاحية بـ 30 يوماً.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from core.security import get_current_user, require_roles
from database import data_manager
from schemas.convention import ConventionCreate, ConventionUpdate, ConventionResponse

router = APIRouter(prefix="/conventions", tags=["الاتفاقيات والعقود السنوية (Conventions)"])


@router.get("", summary="جلب قائمة الاتفاقيات")
def list_conventions(
    client_id: Optional[int] = None,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] == "ClientUser":
        client_id = current_user.get("client_id")

    if client_id:
        return data_manager.conventions.get_conventions_by_client(client_id)

    # للمشرفين
    with data_manager.db.get_db_connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT conv.*, c.facility_name, c.client_code, c.city,
                   pp.name_ar AS pricing_plan_name_ar,
                   DATEDIFF(conv.end_date, CURRENT_DATE()) AS days_remaining
            FROM Conventions conv
            JOIN Clients c ON conv.client_id = c.id
            LEFT JOIN PricingPlans pp ON conv.pricing_plan_id = pp.id
            ORDER BY conv.start_date DESC
            """
        )
        return cursor.fetchall()


@router.get("/expiring-alerts", summary="تنبيهات الاتفاقيات التي ستنتهي صلاحيتها خلال 30 يوماً")
def get_expiring_renewal_alerts(
    days: int = Query(default=30, ge=1, le=90),
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    """
    توليد قائمة الاتفاقيات التي قاربت على الانتهاء لحماية ترخيص العميل الصحي وإرسال إشعارات التجديد.
    """
    return data_manager.conventions.get_expiring_conventions(days_threshold=days)


@router.post("", summary="إبرام اتفاقية معالجة جديدة")
def create_new_convention(
    conv_data: ConventionCreate,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    conv_id = data_manager.conventions.create_convention(
        client_id=conv_data.client_id,
        start_date=conv_data.start_date,
        end_date=conv_data.end_date,
        pricing_plan_id=conv_data.pricing_plan_id,
        fixed_annual_fee=conv_data.fixed_annual_fee,
        default_rate_per_kg=conv_data.default_rate_per_kg,
        terms_and_conditions=conv_data.terms_and_conditions,
        auto_renew=conv_data.auto_renew,
        created_by_user_id=current_user["id"],
    )
    if not conv_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل إنشاء الاتفاقية")

    data_manager.system_logs.log_event(
        action="CONVENTION_CREATED",
        resource_type="Convention",
        resource_id=conv_id,
        user_id=current_user["id"],
        details={"client_id": conv_data.client_id, "start": conv_data.start_date, "end": conv_data.end_date},
    )
    return {"message": "تم إبرام الاتفاقية بنجاح", "convention_id": conv_id}


@router.get("/{conv_id}", summary="جلب تفاصيل اتفاقية محددة")
def get_convention_details(
    conv_id: int,
    current_user: dict = Depends(get_current_user),
):
    conv = data_manager.conventions.get_convention_by_id(conv_id)
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="الاتفاقية غير موجودة")

    if current_user["role"] == "ClientUser" and current_user.get("client_id") != conv["client_id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول لهذه الاتفاقية")

    return conv


@router.put("/{conv_id}/status", summary="تحديث حالة الاتفاقية")
def update_convention_status(
    conv_id: int,
    status_val: str = Query(..., pattern="^(ACTIVE|EXPIRING_SOON|EXPIRED|TERMINATED|DRAFT)$"),
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    success = data_manager.conventions.update_convention_status(conv_id, status_val)
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="فشل تحديث حالة الاتفاقية")
    return {"message": "تم تحديث حالة الاتفاقية بنجاح"}
