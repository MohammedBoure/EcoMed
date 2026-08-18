"""
database/client_manager.py
--------------------------
إدارة المؤسسات والمنشآت الصحية (مستشفيات، عيادات، مخابر، صيدليات، عيادات بيطرية).
"""

import logging
from typing import List, Dict, Optional, Any
from datetime import datetime

logger = logging.getLogger("ECOMED_DB")


class ClientManager:
    """
    مسؤول عن إدارة بيانات المنشآت الصحية المشتركة، حساباتها المالية، وتحديث أرصدتها.
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def generate_next_client_code(self) -> str:
        """توليد كود عميل تسلسلي فريد تلقائياً (مثال: CLI-2026-0001)."""
        current_year = datetime.now().year
        prefix = f"CLI-{current_year}-"
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT client_code FROM Clients WHERE client_code LIKE %s ORDER BY id DESC LIMIT 1",
                    (f"{prefix}%",),
                )
                row = cursor.fetchone()
                if row:
                    last_code = row[0]
                    last_num = int(last_code.split("-")[-1])
                    next_num = last_num + 1
                else:
                    next_num = 1
                return f"{prefix}{next_num:04d}"
        except Exception as e:
            logger.error(f"Error generating client code: {e}")
            import random
            return f"{prefix}{random.randint(1000, 9999)}"

    def add_client(
        self,
        facility_name: str,
        facility_type: str,
        phone: str,
        address: str,
        city: str = "Jijel",
        state_wilaya: str = "Jijel",
        director_name: Optional[str] = None,
        license_number: Optional[str] = None,
        email: Optional[str] = None,
        postal_code: Optional[str] = None,
        gps_lat: Optional[float] = None,
        gps_lng: Optional[float] = None,
        tax_id_nif: Optional[str] = None,
        commercial_reg_rc: Optional[str] = None,
        article_imposition_ai: Optional[str] = None,
        notes: Optional[str] = None,
        client_code: Optional[str] = None,
    ) -> Optional[int]:
        """إضافة منشأة صحية جديدة للنظام."""
        try:
            if not client_code:
                client_code = self.generate_next_client_code()

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO Clients (
                        client_code, facility_name, facility_type, director_name, license_number,
                        phone, email, address, city, state_wilaya, postal_code,
                        gps_lat, gps_lng, tax_id_nif, commercial_reg_rc, article_imposition_ai,
                        account_balance, is_active, notes
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 0.00, TRUE, %s)
                """
                cursor.execute(
                    query,
                    (
                        client_code,
                        facility_name,
                        facility_type,
                        director_name,
                        license_number,
                        phone,
                        email,
                        address,
                        city,
                        state_wilaya,
                        postal_code,
                        gps_lat,
                        gps_lng,
                        tax_id_nif,
                        commercial_reg_rc,
                        article_imposition_ai,
                        notes,
                    ),
                )
                client_id = cursor.lastrowid
                logger.info(f"Client '{facility_name}' ({client_code}) created with ID {client_id}")
                return client_id
        except Exception as e:
            logger.error(f"Error adding client '{facility_name}': {e}")
            return None

    def get_client_by_id(self, client_id: int) -> Optional[Dict[str, Any]]:
        """جلب تفاصيل منشأة صحية مع ملخص الاتفاقية والامتثال."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT c.*,
                           (SELECT COUNT(*) FROM PickupRequests WHERE client_id = c.id) AS total_pickups,
                           (SELECT COALESCE(SUM(certified_weight_kg), 0) FROM BordereauxSuivi WHERE client_id = c.id) AS total_waste_kg,
                           (SELECT COUNT(*) FROM DestructionCertificates WHERE client_id = c.id) AS total_certificates,
                           conv.convention_number, conv.status AS convention_status, conv.end_date AS convention_end_date
                    FROM Clients c
                    LEFT JOIN Conventions conv ON conv.client_id = c.id AND conv.status IN ('ACTIVE', 'EXPIRING_SOON')
                    WHERE c.id = %s
                    LIMIT 1
                """
                cursor.execute(query, (client_id,))
                return cursor.fetchone()
        except Exception as e:
            logger.error(f"Error fetching client {client_id}: {e}")
            return None

    def get_client_by_code(self, client_code: str) -> Optional[Dict[str, Any]]:
        """جلب العميل بواسطة الكود."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                cursor.execute("SELECT * FROM Clients WHERE client_code = %s", (client_code,))
                return cursor.fetchone()
        except Exception as e:
            logger.error(f"Error fetching client by code {client_code}: {e}")
            return None

    def get_all_clients(
        self,
        facility_type: Optional[str] = None,
        city: Optional[str] = None,
        is_active: Optional[bool] = None,
        search: Optional[str] = None,
        limit: int = 100,
        offset: int = 0,
    ) -> List[Dict[str, Any]]:
        """جلب قائمة المنشآت الصحية مع الفلترة والبحث السريع."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT c.*,
                           conv.convention_number, conv.status AS convention_status, conv.end_date AS convention_end_date,
                           (SELECT COALESCE(SUM(certified_weight_kg), 0) FROM BordereauxSuivi WHERE client_id = c.id) AS total_waste_kg
                    FROM Clients c
                    LEFT JOIN Conventions conv ON conv.client_id = c.id AND conv.status IN ('ACTIVE', 'EXPIRING_SOON')
                    WHERE 1=1
                """
                params = []

                if facility_type:
                    query += " AND c.facility_type = %s"
                    params.append(facility_type)
                if city:
                    query += " AND c.city = %s"
                    params.append(city)
                if is_active is not None:
                    query += " AND c.is_active = %s"
                    params.append(int(is_active))
                if search:
                    query += " AND (c.facility_name LIKE %s OR c.client_code LIKE %s OR c.director_name LIKE %s OR c.phone LIKE %s)"
                    search_term = f"%{search}%"
                    params.extend([search_term, search_term, search_term, search_term])

                query += " ORDER BY c.id DESC LIMIT %s OFFSET %s"
                params.extend([limit, offset])

                cursor.execute(query, tuple(params))
                return cursor.fetchall()
        except Exception as e:
            logger.error(f"Error listing clients: {e}")
            return []

    def update_client(self, client_id: int, **kwargs) -> bool:
        """تحديث بيانات المنشأة الصحية."""
        try:
            allowed_keys = {
                "facility_name",
                "facility_type",
                "director_name",
                "license_number",
                "phone",
                "email",
                "address",
                "city",
                "state_wilaya",
                "postal_code",
                "gps_lat",
                "gps_lng",
                "tax_id_nif",
                "commercial_reg_rc",
                "article_imposition_ai",
                "is_active",
                "notes",
            }
            updates = []
            params = []
            for key, val in kwargs.items():
                if key in allowed_keys and val is not None:
                    updates.append(f"{key} = %s")
                    params.append(val)

            if not updates:
                return True

            query = f"UPDATE Clients SET {', '.join(updates)} WHERE id = %s"
            params.append(client_id)

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(query, tuple(params))
                return cursor.rowcount >= 0
        except Exception as e:
            logger.error(f"Error updating client {client_id}: {e}")
            return False

    def update_account_balance(self, client_id: int, delta_amount: float) -> bool:
        """تعديل الرصيد المالي للعميل (موجب = دين عليه، سالب = تسديد)."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "UPDATE Clients SET account_balance = account_balance + %s WHERE id = %s",
                    (delta_amount, client_id),
                )
                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error adjusting client balance for {client_id}: {e}")
            return False
