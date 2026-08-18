"""
api/v1/dashboard.py
-------------------
مسارات لوحات التحكم التفاعلية للمدير التنفيذي، السائق الميداني، وبوابة العميل (React Ready).
"""

from fastapi import APIRouter, Depends, HTTPException, status
from core.security import get_current_user, require_roles
from database import data_manager
from schemas.dashboard import ExecutiveDashboardResponse

router = APIRouter(prefix="/dashboard", tags=["لوحات التحكم والإحصائيات (Dashboards)"])


@router.get("/executive", summary="لوحة تحكم المدير التنفيذي (KPIs, Weights, Receivables)")
def get_executive_dashboard(
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    """
    إحصائيات حيوية: إجمالي الأوزان المعالجة، كميات الأدوية المحروقة، سعة الفرن المستهلكة، ومتابعة الديون.
    """
    return data_manager.reports.get_executive_kpis()


@router.get("/driver", summary="واجهة السائق اللوجستية (مسار الجمع اليومي والمؤسسات)")
def get_driver_dashboard(
    current_user: dict = Depends(require_roles(["Driver", "Admin", "PlantManager"])),
):
    """
    قائمة بمسارات الجمع اليومية وتوزيع العيادات والمخابر جغرافياً في ولاية جيجل وما جاورها.
    """
    driver_id = current_user["id"]
    with data_manager.db.get_db_connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT pr.*, 
                   c.facility_name, c.client_code, c.facility_type, c.phone AS client_phone,
                   c.address AS client_address, c.city AS client_city, c.gps_lat, c.gps_lng,
                   v.plate_number AS vehicle_plate
            FROM PickupRequests pr
            JOIN Clients c ON pr.client_id = c.id
            LEFT JOIN Vehicles v ON pr.assigned_vehicle_id = v.id
            WHERE pr.assigned_driver_id = %s AND pr.status IN ('TRUCK_DISPATCHED', 'SCHEDULED', 'REQUESTED')
            ORDER BY pr.urgency = 'CRITICAL' DESC, pr.urgency = 'URGENT' DESC, pr.id ASC
            """,
            (driver_id,),
        )
        active_stops = cursor.fetchall()

        cursor.execute(
            """
            SELECT bsd.*, c.facility_name, c.client_code, wt.name_ar AS waste_type_name_ar
            FROM BordereauxSuivi bsd
            JOIN Clients c ON bsd.client_id = c.id
            JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
            WHERE bsd.driver_id = %s AND DATE(bsd.pickup_datetime) = CURRENT_DATE()
            ORDER BY bsd.id DESC
            """,
            (driver_id,),
        )
        today_completed = cursor.fetchall()

        return {
            "driver_name": current_user["full_name"],
            "driver_phone": current_user.get("phone"),
            "active_stops": active_stops,
            "today_completed_manifests": today_completed,
            "total_stops_count": len(active_stops),
            "completed_count": len(today_completed),
        }


@router.get("/client-portal", summary="لوحة بوابة العميل (B2B Client Portal Overview)")
def get_client_portal_dashboard(
    current_user: dict = Depends(get_current_user),
):
    """
    بوابة العميل: متابعة حالة الطلبات، العقود، الرصيد المالي، والوصول الفوري لشهادات الحرق والـ BSD.
    """
    client_id = current_user.get("client_id")
    if not client_id and current_user["role"] != "Admin":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="الحساب غير مرتبط بأي منشأة صحية")

    client = data_manager.clients.get_client_by_id(client_id) if client_id else {}
    manifests = data_manager.manifests.get_client_bsd_archive(client_id, limit=5) if client_id else []
    certificates = data_manager.certificates.get_client_certificates(client_id, limit=5) if client_id else []

    return {
        "client": client,
        "recent_manifests": manifests,
        "recent_certificates": certificates,
    }
