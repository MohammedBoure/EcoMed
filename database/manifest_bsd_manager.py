"""
database/manifest_bsd_manager.py
--------------------------------
إدارة استمارة التتبع الرقمية (Bordereau de Suivi des Déchets - BSD)،
تسجيل الوزن الميداني الدقيق، التوقيع الإلكتروني لمسؤول المخبر/العيادة، وتوليد الوصولات الفورية.
"""

import logging
from typing import List, Dict, Optional, Any
from datetime import datetime

logger = logging.getLogger("ECOMED_DB")


class ManifestBSDManager:
    """
    مسؤول عن توثيق حركة النفايات من لحظة الاستلام الميداني حتى وصولها للمحرقة (BSD).
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def generate_bsd_number(self) -> str:
        """توليد رقم استمارة تتبع تسلسلي فريد (مثال: BSD-2026-00045)."""
        current_year = datetime.now().year
        prefix = f"BSD-{current_year}-"
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT bsd_number FROM BordereauxSuivi WHERE bsd_number LIKE %s ORDER BY id DESC LIMIT 1",
                    (f"{prefix}%",),
                )
                row = cursor.fetchone()
                if row:
                    last_num = int(row[0].split("-")[-1])
                    next_num = last_num + 1
                else:
                    next_num = 1
                return f"{prefix}{next_num:05d}"
        except Exception as e:
            logger.error(f"Error generating BSD number: {e}")
            import random
            return f"{prefix}{random.randint(10000, 99999)}"

    def record_field_pickup_bsd(
        self,
        pickup_request_id: int,
        client_id: int,
        waste_type_id: int,
        driver_id: int,
        vehicle_id: int,
        certified_weight_kg: float,
        containers_count: int,
        client_supervisor_name: str,
        packaging_type: str = "YELLOW_BOX",
        client_signature_data: Optional[str] = None,
        driver_signature_data: Optional[str] = None,
        pickup_gps_lat: Optional[float] = None,
        pickup_gps_lng: Optional[float] = None,
        notes: Optional[str] = None,
    ) -> Optional[int]:
        """
        تسجيل استلام النفايات من الميدان بلحظة الوزن والتوقيع الرقمي (BSD)،
        وتحديث حالة طلب الجمع المرتبط إلى 'COLLECTED'.
        """
        try:
            bsd_number = self.generate_bsd_number()

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()

                query = """
                    INSERT INTO BordereauxSuivi (
                        bsd_number, pickup_request_id, client_id, waste_type_id,
                        driver_id, vehicle_id, certified_weight_kg, containers_count,
                        packaging_type, client_supervisor_name, client_signature_data,
                        driver_signature_data, pickup_gps_lat, pickup_gps_lng,
                        status, notes
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'EMITTED', %s)
                """
                cursor.execute(
                    query,
                    (
                        bsd_number,
                        pickup_request_id,
                        client_id,
                        waste_type_id,
                        driver_id,
                        vehicle_id,
                        certified_weight_kg,
                        containers_count,
                        packaging_type,
                        client_supervisor_name,
                        client_signature_data,
                        driver_signature_data,
                        pickup_gps_lat,
                        pickup_gps_lng,
                        notes,
                    ),
                )
                bsd_id = cursor.lastrowid

                # تحديث حالة طلب الجمع والوزن الفعلي المسجل
                cursor.execute(
                    """
                    UPDATE PickupRequests 
                    SET status = 'COLLECTED', actual_weight_kg = %s
                    WHERE id = %s
                    """,
                    (certified_weight_kg, pickup_request_id),
                )

                logger.info(f"BSD '{bsd_number}' recorded successfully with ID {bsd_id} (Weight: {certified_weight_kg}kg)")
                return bsd_id
        except Exception as e:
            logger.error(f"Error recording field pickup BSD: {e}")
            return None

    def get_bsd_by_id(self, bsd_id: int) -> Optional[Dict[str, Any]]:
        """جلب تفاصيل استمارة التتبع الرقمية BSD بالكامل."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT bsd.*,
                           c.facility_name, c.client_code, c.facility_type, c.director_name, c.address AS client_address,
                           c.phone AS client_phone, c.city AS client_city,
                           wt.name_ar AS waste_type_name_ar, wt.name_fr AS waste_type_name_fr, wt.un_code, wt.hazard_level,
                           u.full_name AS driver_name, u.phone AS driver_phone,
                           v.plate_number AS vehicle_plate, v.make_model AS vehicle_model,
                           pr.request_number
                    FROM BordereauxSuivi bsd
                    JOIN Clients c ON bsd.client_id = c.id
                    JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
                    JOIN Users u ON bsd.driver_id = u.id
                    JOIN Vehicles v ON bsd.vehicle_id = v.id
                    JOIN PickupRequests pr ON bsd.pickup_request_id = pr.id
                    WHERE bsd.id = %s
                """
                cursor.execute(query, (bsd_id,))
                return cursor.fetchone()
        except Exception as e:
            logger.error(f"Error fetching BSD {bsd_id}: {e}")
            return None

    def get_bsd_by_number(self, bsd_number: str) -> Optional[Dict[str, Any]]:
        """جلب الاستمارة بواسطة رقم الـ BSD."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT bsd.*, c.facility_name, c.client_code, wt.name_ar AS waste_type_name_ar
                    FROM BordereauxSuivi bsd
                    JOIN Clients c ON bsd.client_id = c.id
                    JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
                    WHERE bsd.bsd_number = %s
                """
                cursor.execute(query, (bsd_number,))
                return cursor.fetchone()
        except Exception as e:
            logger.error(f"Error fetching BSD by number {bsd_number}: {e}")
            return None

    def get_client_bsd_archive(self, client_id: int, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        """جلب الأرشيف الرقمي غير المحدود لاستمارات التتبع للعيادة/المخبر."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT bsd.id, bsd.bsd_number, bsd.pickup_datetime, bsd.certified_weight_kg,
                           bsd.containers_count, bsd.packaging_type, bsd.status,
                           wt.name_ar AS waste_type_name_ar, wt.name_fr AS waste_type_name_fr,
                           v.plate_number AS vehicle_plate, u.full_name AS driver_name,
                           cert.id AS certificate_id, cert.certificate_number
                    FROM BordereauxSuivi bsd
                    JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
                    JOIN Users u ON bsd.driver_id = u.id
                    JOIN Vehicles v ON bsd.vehicle_id = v.id
                    LEFT JOIN DestructionCertificates cert ON cert.bsd_id = bsd.id
                    WHERE bsd.client_id = %s
                    ORDER BY bsd.pickup_datetime DESC
                    LIMIT %s OFFSET %s
                """
                cursor.execute(query, (client_id, limit, offset))
                return cursor.fetchall()
        except Exception as e:
            logger.error(f"Error fetching client BSD archive for {client_id}: {e}")
            return []

    def update_bsd_status(self, bsd_id: int, status: str) -> bool:
        """تحديث حالة استمارة التتبع (TRANSPORTED, DELIVERED_AT_PLANT, INCINERATED)."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("UPDATE BordereauxSuivi SET status = %s WHERE id = %s", (status, bsd_id))
                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error updating BSD status {bsd_id}: {e}")
            return False
