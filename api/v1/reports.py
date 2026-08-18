"""
api/v1/reports.py
-----------------
مسارات تقارير الامتثال البيئي والصحي لمديرية البيئة ووزارة الصحة.
"""

from fastapi import APIRouter, Depends, Query
from core.security import require_roles
from database import data_manager
from schemas.report import EnvironmentalReportResponse

router = APIRouter(prefix="/reports", tags=["التقارير والامتثال الرقابي (Reports & Compliance)"])


@router.get("/environmental", summary="تقرير الامتثال الدوري لمديرية البيئة")
def get_environmental_report(
    start_date: str = Query(..., description="تاريخ البداية (YYYY-MM-DD)"),
    end_date: str = Query(..., description="تاريخ النهاية (YYYY-MM-DD)"),
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    """
    توليد تقرير الأداء الدوري المعتمد لتقديمه لمديرية البيئة متضمناً الأوزان المحروقة والرماد المتبقي.
    """
    return data_manager.reports.get_environmental_compliance_report(start_date=start_date, end_date=end_date)
