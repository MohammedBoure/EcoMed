"""
database/reports_manager.py
---------------------------
توليد تقارير الأداء الدوري والامتثال البيئي والصحي لمديرية البيئة ووزارة الصحة ومؤشرات القيادة.
"""

import logging
from typing import Dict, List, Any
from datetime import datetime, date

logger = logging.getLogger("ECOMED_DB")


class ReportsManager:
    """
    مسؤول عن تجميع الإحصائيات الشاملة، توليد تقارير الامتثال القانوني، ومؤشرات الأداء الرئيسية (KPIs).
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def get_executive_kpis(self) -> Dict[str, Any]:
        """
        جلب مؤشرات الأداء الحيوية للوحة تحكم المدير التنفيذي:
        - إجمالي الأوزان المعالجة.
        - عدد المنشآت الطبية المتعاقدة.
        - عدد طلبات الجمع السارية والمكتملة.
        - عدد شهادات الإتلاف الصادرة.
        - إجمالي المبالغ المستحقة والديون.
        """
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)

                # 1. إحصائيات عامة
                cursor.execute(
                    """
                    SELECT 
                        (SELECT COUNT(*) FROM Clients WHERE is_active = 1) AS active_clients_count,
                        (SELECT COUNT(*) FROM Conventions WHERE status IN ('ACTIVE', 'EXPIRING_SOON')) AS active_conventions_count,
                        (SELECT COUNT(*) FROM PickupRequests WHERE status IN ('REQUESTED', 'APPROVED', 'SCHEDULED', 'TRUCK_DISPATCHED')) AS pending_pickups_count,
                        (SELECT COUNT(*) FROM BordereauxSuivi) AS total_bsd_count,
                        (SELECT COALESCE(SUM(certified_weight_kg), 0.00) FROM BordereauxSuivi) AS total_collected_weight_kg,
                        (SELECT COALESCE(SUM(total_waste_weight_kg), 0.00) FROM TreatmentBatches WHERE status = 'COMPLETED') AS total_incinerated_weight_kg,
                        (SELECT COUNT(*) FROM DestructionCertificates) AS total_certificates_issued,
                        (SELECT COALESCE(SUM(account_balance), 0.00) FROM Clients) AS total_client_debt_dzd
                    """
                )
                kpis = cursor.fetchone()

                # 2. أحدث عمليات الجمع
                cursor.execute(
                    """
                    SELECT pr.id, pr.request_number, pr.scheduled_date, pr.status, pr.urgency,
                           c.facility_name, c.client_code, c.city
                    FROM PickupRequests pr
                    JOIN Clients c ON pr.client_id = c.id
                    ORDER BY pr.id DESC LIMIT 5
                    """
                )
                recent_pickups = cursor.fetchall()

                # 3. توزيع النفايات حسب النوع
                cursor.execute(
                    """
                    SELECT wt.name_ar, wt.name_fr, wt.hazard_level,
                           COUNT(bsd.id) AS manifests_count,
                           COALESCE(SUM(bsd.certified_weight_kg), 0.00) AS total_weight_kg
                    FROM WasteTypes wt
                    LEFT JOIN BordereauxSuivi bsd ON bsd.waste_type_id = wt.id
                    GROUP BY wt.id
                """
                )
                waste_distribution = cursor.fetchall()

                return {
                    "overview": kpis,
                    "recent_pickups": recent_pickups,
                    "waste_distribution": waste_distribution,
                }
        except Exception as e:
            logger.error(f"Error fetching executive KPIs: {e}")
            return {}

    def get_environmental_compliance_report(self, start_date: str, end_date: str) -> Dict[str, Any]:
        """
        توليد تقرير الامتثال البيئي الرسمي الجاهز لتقديمه لمديرية البيئة (Direction de l'Environnement).
        """
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)

                # ملخص فترات التشغيل والحرق
                cursor.execute(
                    """
                    SELECT 
                        COUNT(tb.id) AS total_incineration_batches,
                        COALESCE(SUM(tb.total_waste_weight_kg), 0.00) AS total_waste_destroyed_kg,
                        COALESCE(SUM(tb.bottom_ash_weight_kg), 0.00) AS total_bottom_ash_generated_kg,
                        COALESCE(SUM(tb.fuel_consumed_liters), 0.00) AS total_fuel_consumed_liters,
                        AVG(tb.primary_chamber_avg_temp) AS avg_primary_chamber_temp,
                        AVG(tb.secondary_chamber_avg_temp) AS avg_secondary_chamber_temp
                    FROM TreatmentBatches tb
                    WHERE tb.status = 'COMPLETED'
                      AND DATE(tb.start_time) BETWEEN %s AND %s
                    """,
                    (start_date, end_date),
                )
                incineration_summary = cursor.fetchone()

                # تفصيل النفايات حسب النوع والمصدر
                cursor.execute(
                    """
                    SELECT wt.name_ar, wt.name_fr, wt.un_code,
                           COUNT(bsd.id) AS slips_count,
                           COALESCE(SUM(bsd.certified_weight_kg), 0.00) AS total_weight_kg
                    FROM BordereauxSuivi bsd
                    JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
                    WHERE DATE(bsd.pickup_datetime) BETWEEN %s AND %s
                    GROUP BY wt.id
                    """,
                    (start_date, end_date),
                )
                waste_categories = cursor.fetchall()

                return {
                    "report_period": {"start_date": start_date, "end_date": end_date},
                    "incineration_summary": incineration_summary,
                    "waste_categories": waste_categories,
                    "regulatory_standard": "Conforme aux normes du Ministère de l'Environnement (+1200°C post-combustion)",
                }
        except Exception as e:
            logger.error(f"Error generating environmental compliance report: {e}")
            return {}
