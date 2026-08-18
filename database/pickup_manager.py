"""
database/pickup_manager.py
--------------------------
إدارة طلبات جمع النفايات الطبية وجدولة المسارات الميدانية للشاحنات والسائقين.
"""

import logging
from typing import List, Dict, Optional, Any
from datetime import datetime, date

logger = logging.getLogger("ECOMED_DB")


class PickupManager:
    """
    مسؤول عن إدارة دورة حياة طلبات الجمع (On-Demand & Scheduled Pickups)
    وتوزيع المسارات الميدانية على السائقين.
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def generate_request_number(self) -> str:
        """توليد رقم طلب جمع تسلسلي فريد (مثال: REQ-2026-0045)."""
        current_year = datetime.now().year
        prefix = f"REQ-{current_year}-"
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT request_number FROM PickupRequests WHERE request_number LIKE %s ORDER BY id DESC LIMIT 1",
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
            logger.error(f"Error generating pickup request number: {e}")
            import random
            return f"{prefix}{random.randint(1000, 9999)}"

    def create_pickup_request(
        self,
        client_id: int,
        scheduled_date: Optional[str] = None,
        waste_types_summary: Optional[str] = None,
        estimated_containers_count: int = 1,
        estimated_weight_kg: float = 10.0,
        urgency: str = "NORMAL",
        time_slot: str = "Morning (08:00 - 12:00)",
        client_notes: Optional[str] = None,
        convention_id: Optional[int] = None,
        created_by_user_id: Optional[int] = None,
    ) -> Optional[int]:
        """إنشاء طلب جمع نفايات طبية جديد."""
        try:
            request_number = self.generate_request_number()
            if not scheduled_date:
                scheduled_date = date.today().isoformat()

            # جلب معرف الاتفاقية السارية إن لم يُحدد
            if not convention_id:
                with self.db.get_db_connection() as conn:
                    cursor = conn.cursor()
                    cursor.execute(
                        "SELECT id FROM Conventions WHERE client_id = %s AND status IN ('ACTIVE', 'EXPIRING_SOON') LIMIT 1",
                        (client_id,),
                    )
                    row = cursor.fetchone()
                    if row:
                        convention_id = row[0]

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO PickupRequests (
                        request_number, client_id, convention_id, status, urgency,
                        scheduled_date, time_slot, waste_types_summary,
                        estimated_containers_count, estimated_weight_kg,
                        client_notes, created_by_user_id
                    ) VALUES (%s, %s, %s, 'REQUESTED', %s, %s, %s, %s, %s, %s, %s, %s)
                """
                cursor.execute(
                    query,
                    (
                        request_number,
                        client_id,
                        convention_id,
                        urgency,
                        scheduled_date,
                        time_slot,
                        waste_types_summary,
                        estimated_containers_count,
                        estimated_weight_kg,
                        client_notes,
                        created_by_user_id,
                    ),
                )
                req_id = cursor.lastrowid
                logger.info(f"Pickup request '{request_number}' created for client {client_id}")
                return req_id
        except Exception as e:
            logger.error(f"Error creating pickup request: {e}")
            return None

    def get_pickup_by_id(self, request_id: int) -> Optional[Dict[str, Any]]:
        """جلب تفاصيل طلب الجمع مع بيانات العميل والشاحنة والسائق."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT pr.*, 
                           c.facility_name, c.client_code, c.facility_type, c.phone AS client_phone,
                           c.address AS client_address, c.city AS client_city, c.gps_lat, c.gps_lng,
                           u.full_name AS driver_name, u.phone AS driver_phone,
                           v.plate_number AS vehicle_plate, v.make_model AS vehicle_model,
                           bsd.id AS bsd_id, bsd.bsd_number, bsd.certified_weight_kg, bsd.status AS bsd_status
                    FROM PickupRequests pr
                    JOIN Clients c ON pr.client_id = c.id
                    LEFT JOIN Users u ON pr.assigned_driver_id = u.id
                    LEFT JOIN Vehicles v ON pr.assigned_vehicle_id = v.id
                    LEFT JOIN BordereauxSuivi bsd ON bsd.pickup_request_id = pr.id
                    WHERE pr.id = %s
                """
                cursor.execute(query, (request_id,))
                return cursor.fetchone()
        except Exception as e:
            logger.error(f"Error fetching pickup request {request_id}: {e}")
            return None

    def get_all_pickups(
        self,
        client_id: Optional[int] = None,
        driver_id: Optional[int] = None,
        status: Optional[str] = None,
        scheduled_date: Optional[str] = None,
        limit: int = 100,
        offset: int = 0,
    ) -> List[Dict[str, Any]]:
        """جلب قائمة طلبات الجمع مع إمكانية الفلترة."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT pr.*, 
                           c.facility_name, c.client_code, c.facility_type, c.city,
                           u.full_name AS driver_name,
                           v.plate_number AS vehicle_plate,
                           bsd.id AS bsd_id, bsd.bsd_number, bsd.certified_weight_kg
                    FROM PickupRequests pr
                    JOIN Clients c ON pr.client_id = c.id
                    LEFT JOIN Users u ON pr.assigned_driver_id = u.id
                    LEFT JOIN Vehicles v ON pr.assigned_vehicle_id = v.id
                    LEFT JOIN BordereauxSuivi bsd ON bsd.pickup_request_id = pr.id
                    WHERE 1=1
                """
                params = []

                if client_id is not None:
                    query += " AND pr.client_id = %s"
                    params.append(client_id)
                if driver_id is not None:
                    query += " AND pr.assigned_driver_id = %s"
                    params.append(driver_id)
                if status:
                    query += " AND pr.status = %s"
                    params.append(status)
                if scheduled_date:
                    query += " AND pr.scheduled_date = %s"
                    params.append(scheduled_date)

                query += " ORDER BY pr.scheduled_date DESC, pr.id DESC LIMIT %s OFFSET %s"
                params.extend([limit, offset])

                cursor.execute(query, tuple(params))
                return cursor.fetchall()
        except Exception as e:
            logger.error(f"Error listing pickups: {e}")
            return []

    def assign_driver_and_vehicle(
        self, request_id: int, driver_id: int, vehicle_id: int, scheduled_date: Optional[str] = None
    ) -> bool:
        """إسناد سائق وشاحنة لطلب الجمع وتحديث حالته إلى TRUCK_DISPATCHED."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                if scheduled_date:
                    query = """
                        UPDATE PickupRequests 
                        SET assigned_driver_id = %s, assigned_vehicle_id = %s, 
                            scheduled_date = %s, status = 'TRUCK_DISPATCHED'
                        WHERE id = %s
                    """
                    cursor.execute(query, (driver_id, vehicle_id, scheduled_date, request_id))
                else:
                    query = """
                        UPDATE PickupRequests 
                        SET assigned_driver_id = %s, assigned_vehicle_id = %s, status = 'TRUCK_DISPATCHED'
                        WHERE id = %s
                    """
                    cursor.execute(query, (driver_id, vehicle_id, request_id))

                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error assigning driver to pickup {request_id}: {e}")
            return False

    def update_pickup_status(self, request_id: int, status: str, actual_weight_kg: Optional[float] = None) -> bool:
        """تحديث حالة طلب الجمع (COLLECTED, RECEIVED_AT_FACILITY, TREATED_INCINERATED, etc)."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                if actual_weight_kg is not None:
                    query = "UPDATE PickupRequests SET status = %s, actual_weight_kg = %s WHERE id = %s"
                    cursor.execute(query, (status, actual_weight_kg, request_id))
                else:
                    query = "UPDATE PickupRequests SET status = %s WHERE id = %s"
                    cursor.execute(query, (status, request_id))
                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error updating pickup status for {request_id}: {e}")
            return False
