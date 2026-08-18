"""
database/convention_manager.py
------------------------------
إدارة الاتفاقيات والعقود السنوية، قواعد التسعير المخصصة، وإشعارات التجديد الدورية.
"""

import logging
from typing import List, Dict, Optional, Any
from datetime import datetime, date, timedelta

logger = logging.getLogger("ECOMED_DB")


class ConventionManager:
    """
    مسؤول عن الاتفاقيات القانونية مع المنشآت الصحية لحرق ومعالجة النفايات وتتبع تجديد العقود.
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def generate_convention_number(self) -> str:
        """توليد رقم اتفاقية مميز (مثال: CONV-2026-0012)."""
        current_year = datetime.now().year
        prefix = f"CONV-{current_year}-"
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT convention_number FROM Conventions WHERE convention_number LIKE %s ORDER BY id DESC LIMIT 1",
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
            logger.error(f"Error generating convention number: {e}")
            import random
            return f"{prefix}{random.randint(1000, 9999)}"

    def create_convention(
        self,
        client_id: int,
        start_date: str,
        end_date: str,
        pricing_plan_id: Optional[int] = None,
        fixed_annual_fee: float = 0.0,
        default_rate_per_kg: float = 150.0,
        terms_and_conditions: Optional[str] = None,
        auto_renew: bool = True,
        created_by_user_id: Optional[int] = None,
        convention_number: Optional[str] = None,
    ) -> Optional[int]:
        """إنشاء اتفاقية معالجة سنوية جديدة."""
        try:
            if not convention_number:
                convention_number = self.generate_convention_number()

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO Conventions (
                        convention_number, client_id, start_date, end_date, status,
                        pricing_plan_id, fixed_annual_fee, default_rate_per_kg,
                        terms_and_conditions, auto_renew, renewal_alert_sent, created_by_user_id
                    ) VALUES (%s, %s, %s, %s, 'ACTIVE', %s, %s, %s, %s, %s, FALSE, %s)
                """
                cursor.execute(
                    query,
                    (
                        convention_number,
                        client_id,
                        start_date,
                        end_date,
                        pricing_plan_id,
                        fixed_annual_fee,
                        default_rate_per_kg,
                        terms_and_conditions,
                        auto_renew,
                        created_by_user_id,
                    ),
                )
                conv_id = cursor.lastrowid
                logger.info(f"Convention '{convention_number}' created for client ID {client_id}")
                return conv_id
        except Exception as e:
            logger.error(f"Error creating convention: {e}")
            return None

    def get_convention_by_id(self, conv_id: int) -> Optional[Dict[str, Any]]:
        """جلب تفاصيل اتفاقية مع بيانات العميل وخطة التسعير."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT conv.*, c.facility_name, c.client_code, c.phone, c.email, c.city,
                           pp.name_ar AS pricing_plan_name_ar, pp.billing_frequency,
                           DATEDIFF(conv.end_date, CURRENT_DATE()) AS days_remaining
                    FROM Conventions conv
                    JOIN Clients c ON conv.client_id = c.id
                    LEFT JOIN PricingPlans pp ON conv.pricing_plan_id = pp.id
                    WHERE conv.id = %s
                """
                cursor.execute(query, (conv_id,))
                return cursor.fetchone()
        except Exception as e:
            logger.error(f"Error fetching convention {conv_id}: {e}")
            return None

    def get_conventions_by_client(self, client_id: int) -> List[Dict[str, Any]]:
        """جلب كل الاتفاقيات الخاصة بعميل معين."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT conv.*, pp.name_ar AS pricing_plan_name_ar,
                           DATEDIFF(conv.end_date, CURRENT_DATE()) AS days_remaining
                    FROM Conventions conv
                    LEFT JOIN PricingPlans pp ON conv.pricing_plan_id = pp.id
                    WHERE conv.client_id = %s
                    ORDER BY conv.start_date DESC
                """
                cursor.execute(query, (client_id,))
                return cursor.fetchall()
        except Exception as e:
            logger.error(f"Error fetching client conventions: {e}")
            return []

    def get_expiring_conventions(self, days_threshold: int = 30) -> List[Dict[str, Any]]:
        """
        جلب الاتفاقيات التي ستنتهي صلاحيتها خلال (30) يوماً لإرسال تنبيهات التجديد
        حمايةً لترخيص العميل الصحي وضمان الاستمرارية القانونية.
        """
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT conv.*, c.facility_name, c.client_code, c.phone, c.email, c.city,
                           DATEDIFF(conv.end_date, CURRENT_DATE()) AS days_remaining
                    FROM Conventions conv
                    JOIN Clients c ON conv.client_id = c.id
                    WHERE conv.status IN ('ACTIVE', 'EXPIRING_SOON')
                      AND conv.end_date BETWEEN CURRENT_DATE() AND DATE_ADD(CURRENT_DATE(), INTERVAL %s DAY)
                    ORDER BY conv.end_date ASC
                """
                cursor.execute(query, (days_threshold,))
                return cursor.fetchall()
        except Exception as e:
            logger.error(f"Error checking expiring conventions: {e}")
            return []

    def update_convention_status(self, conv_id: int, status: str) -> bool:
        """تحديث حالة الاتفاقية (ACTIVE, EXPIRING_SOON, EXPIRED, TERMINATED)."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("UPDATE Conventions SET status = %s WHERE id = %s", (status, conv_id))
                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error updating convention status {conv_id}: {e}")
            return False

    def check_and_update_all_statuses(self) -> int:
        """فحص وتحديث دوري لحالات كافة الاتفاقيات وفق التاريخ الحالي."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                # تحويل العقود المنتهية إلى EXPIRED
                cursor.execute(
                    """
                    UPDATE Conventions 
                    SET status = 'EXPIRED' 
                    WHERE end_date < CURRENT_DATE() AND status != 'EXPIRED' AND status != 'TERMINATED'
                    """
                )
                expired_count = cursor.rowcount

                # تحويل العقود التي قاربت على الانتهاء إلى EXPIRING_SOON
                cursor.execute(
                    """
                    UPDATE Conventions 
                    SET status = 'EXPIRING_SOON' 
                    WHERE end_date >= CURRENT_DATE() 
                      AND end_date <= DATE_ADD(CURRENT_DATE(), INTERVAL 30 DAY) 
                      AND status = 'ACTIVE'
                    """
                )
                expiring_count = cursor.rowcount
                return expired_count + expiring_count
        except Exception as e:
            logger.error(f"Error refreshing convention statuses: {e}")
            return 0
