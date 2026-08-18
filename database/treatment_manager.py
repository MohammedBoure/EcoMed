"""
database/treatment_manager.py
-----------------------------
إدارة عمليات الحرق والمعالجة الحرارية المزدوجة (+1200°C)، وسجلات درجات الحرارة والرماد المتخلف.
"""

import logging
from typing import List, Dict, Optional, Any
from datetime import datetime

logger = logging.getLogger("ECOMED_DB")


class TreatmentManager:
    """
    مسؤول عن إدارة دورات تشغيل المحرقة، تتبع درجات حرارة الحجرات، وربط شحنات الـ BSD بالدفعات المعالجة.
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def generate_batch_number(self) -> str:
        """توليد رقم دفعة حرق فريد (مثال: INC-2026-0034)."""
        current_year = datetime.now().year
        prefix = f"INC-{current_year}-"
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT batch_number FROM TreatmentBatches WHERE batch_number LIKE %s ORDER BY id DESC LIMIT 1",
                    (f"{prefix}%",),
                )
                row = cursor.fetchone()
                if row:
                    last_num = int(row[0].split("-")[-1])
                    next_num = last_num + 1
                else:
                    next_num = 1
                return f"{prefix}{next_num:04d}"
        except Exception as e:
            logger.error(f"Error generating batch number: {e}")
            import random
            return f"{prefix}{random.randint(1000, 9999)}"

    def start_treatment_batch(
        self,
        operator_id: int,
        total_waste_weight_kg: float,
        bsd_ids: List[int],
        incinerator_unit: str = "Pyrotec Dual-Chamber (+1200°C)",
        primary_temp: float = 850.0,
        secondary_temp: float = 1220.0,
        compliance_notes: Optional[str] = None,
    ) -> Optional[int]:
        """
        بدء دفعة حرق جديدة وربط استمارات الـ BSD المضمنة فيها وتحديث حالاتها.
        """
        try:
            batch_number = self.generate_batch_number()

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO TreatmentBatches (
                        batch_number, operator_id, incinerator_unit, start_time,
                        primary_chamber_avg_temp, secondary_chamber_avg_temp,
                        total_waste_weight_kg, status, compliance_notes
                    ) VALUES (%s, %s, %s, CURRENT_TIMESTAMP, %s, %s, %s, 'IN_PROGRESS', %s)
                """
                cursor.execute(
                    query,
                    (
                        batch_number,
                        operator_id,
                        incinerator_unit,
                        primary_temp,
                        secondary_temp,
                        total_waste_weight_kg,
                        compliance_notes,
                    ),
                )
                batch_id = cursor.lastrowid

                # ربط استمارات الـ BSD
                for bsd_id in bsd_ids:
                    cursor.execute(
                        "INSERT IGNORE INTO BatchManifestLinks (batch_id, bsd_id) VALUES (%s, %s)",
                        (batch_id, bsd_id),
                    )
                    cursor.execute(
                        "UPDATE BordereauxSuivi SET status = 'INCINERATED' WHERE id = %s",
                        (bsd_id,),
                    )

                logger.info(f"Treatment batch '{batch_number}' started with ID {batch_id} for {len(bsd_ids)} BSDs")
                return batch_id
        except Exception as e:
            logger.error(f"Error starting treatment batch: {e}")
            return None

    def complete_treatment_batch(
        self,
        batch_id: int,
        bottom_ash_weight_kg: float,
        fuel_consumed_liters: float,
        final_primary_temp: Optional[float] = None,
        final_secondary_temp: Optional[float] = None,
        compliance_notes: Optional[str] = None,
    ) -> bool:
        """إنهاء دفعة الحرق وتسجيل كمية الرماد المتخلف واستهلاك الوقود."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                updates = [
                    "end_time = CURRENT_TIMESTAMP",
                    "status = 'COMPLETED'",
                    "bottom_ash_weight_kg = %s",
                    "fuel_consumed_liters = %s",
                ]
                params = [bottom_ash_weight_kg, fuel_consumed_liters]

                if final_primary_temp is not None:
                    updates.append("primary_chamber_avg_temp = %s")
                    params.append(final_primary_temp)
                if final_secondary_temp is not None:
                    updates.append("secondary_chamber_avg_temp = %s")
                    params.append(final_secondary_temp)
                if compliance_notes is not None:
                    updates.append("compliance_notes = %s")
                    params.append(compliance_notes)

                params.append(batch_id)
                query = f"UPDATE TreatmentBatches SET {', '.join(updates)} WHERE id = %s"
                cursor.execute(query, tuple(params))
                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error completing treatment batch {batch_id}: {e}")
            return False

    def log_temperature(
        self,
        batch_id: int,
        primary_temp: float,
        secondary_temp: float,
        oxygen_level: float = 6.5,
        smoke_pressure: float = 1.2,
    ) -> bool:
        """تسجيل قراءة لحظية لدرجات حرارة الفرن ونسبة الأكسجين للامتثال البيئي."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO ChamberTemperatureLogs (
                        batch_id, primary_temp_celsius, secondary_temp_celsius,
                        oxygen_level_percent, smoke_pressure_kpa
                    ) VALUES (%s, %s, %s, %s, %s)
                """
                cursor.execute(query, (batch_id, primary_temp, secondary_temp, oxygen_level, smoke_pressure))
                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error logging temperature for batch {batch_id}: {e}")
            return False

    def get_batch_by_id(self, batch_id: int) -> Optional[Dict[str, Any]]:
        """جلب تفاصيل دفعة الحرق وقراءات درجات الحرارة المسجلة."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                cursor.execute(
                    """
                    SELECT tb.*, u.full_name AS operator_name
                    FROM TreatmentBatches tb
                    JOIN Users u ON tb.operator_id = u.id
                    WHERE tb.id = %s
                    """,
                    (batch_id,),
                )
                batch = cursor.fetchone()
                if not batch:
                    return None

                # جلب استمارات الـ BSD المضمنة
                cursor.execute(
                    """
                    SELECT bsd.*, c.facility_name, c.client_code, wt.name_ar AS waste_type_name_ar
                    FROM BatchManifestLinks bml
                    JOIN BordereauxSuivi bsd ON bml.bsd_id = bsd.id
                    JOIN Clients c ON bsd.client_id = c.id
                    JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
                    WHERE bml.batch_id = %s
                    """,
                    (batch_id,),
                )
                batch["manifests"] = cursor.fetchall()

                # جلب سجلات درجات الحرارة
                cursor.execute(
                    "SELECT * FROM ChamberTemperatureLogs WHERE batch_id = %s ORDER BY log_time ASC",
                    (batch_id,),
                )
                batch["temp_logs"] = cursor.fetchall()
                return batch
        except Exception as e:
            logger.error(f"Error fetching batch {batch_id}: {e}")
            return None

    def get_all_batches(self, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        """جلب قائمة دفعات الحرق."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT tb.*, u.full_name AS operator_name,
                           (SELECT COUNT(*) FROM BatchManifestLinks WHERE batch_id = tb.id) AS manifests_count
                    FROM TreatmentBatches tb
                    JOIN Users u ON tb.operator_id = u.id
                    ORDER BY tb.start_time DESC
                    LIMIT %s OFFSET %s
                """
                cursor.execute(query, (limit, offset))
                return cursor.fetchall()
        except Exception as e:
            logger.error(f"Error listing treatment batches: {e}")
            return []
