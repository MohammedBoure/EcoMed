"""
database/public_quote_manager.py
--------------------------------
إدارة طلبات عروض الأسعار الإلكترونية السريعة (Devis en ligne) واستفسارات الواجهة العامة.
"""

import json
import logging
from typing import List, Dict, Optional, Any
from datetime import datetime

logger = logging.getLogger("ECOMED_DB")


class PublicQuoteManager:
    """
    مسؤول عن معالجة طلبات التسعير عبر الموقع التعريفي العام وإدارة الفرص التسويقية (Leads).
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def calculate_estimated_cost(self, facility_type: str, monthly_kg: float, waste_types: List[str]) -> Dict[str, Any]:
        """
        حاسبة تقديرية فورية للتكاليف وفق نوع المؤسسة والوزن الشهري المتوقع.
        """
        base_rate = 150.0  # دج للكيلوغرام

        if facility_type in ("HOSPITAL", "CLINIC"):
            base_rate = 130.0
        elif facility_type == "PHARMACY":
            base_rate = 140.0
        elif facility_type == "LABORATORY":
            base_rate = 160.0

        monthly_waste_cost = round(monthly_kg * base_rate, 2)
        annual_convention_estimate = round(monthly_waste_cost * 12 * 0.90, 2)  # خصم 10% للتعاقد السنوي

        return {
            "facility_type": facility_type,
            "monthly_kg": monthly_kg,
            "recommended_rate_per_kg": base_rate,
            "estimated_monthly_cost_dzd": monthly_waste_cost,
            "estimated_annual_cost_dzd": annual_convention_estimate,
            "currency": "DZD",
        }

    def create_public_quote(
        self,
        facility_name: str,
        contact_person: str,
        phone: str,
        facility_type: str,
        estimated_monthly_kg: float,
        waste_types_selected: List[str],
        email: Optional[str] = None,
        city: str = "Jijel",
    ) -> Optional[int]:
        """تسجيل طلب تسعيرة جديد من الواجهة التعريفية."""
        try:
            current_year = datetime.now().year
            quote_number = f"DEV-{current_year}-{datetime.now().strftime('%m%d%H%M%S')}"

            calc = self.calculate_estimated_cost(facility_type, estimated_monthly_kg, waste_types_selected)
            calculated_cost = calc["estimated_monthly_cost_dzd"]
            waste_types_json = json.dumps(waste_types_selected, ensure_ascii=False)

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO PublicQuotes (
                        quote_number, facility_name, contact_person, phone, email,
                        facility_type, city, estimated_monthly_kg, waste_types_selected,
                        calculated_monthly_cost, status
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'NEW_LEAD')
                """
                cursor.execute(
                    query,
                    (
                        quote_number,
                        facility_name,
                        contact_person,
                        phone,
                        email,
                        facility_type,
                        city,
                        estimated_monthly_kg,
                        waste_types_json,
                        calculated_cost,
                    ),
                )
                quote_id = cursor.lastrowid
                logger.info(f"Public quote request '{quote_number}' created for '{facility_name}'")
                return quote_id
        except Exception as e:
            logger.error(f"Error creating public quote: {e}")
            return None

    def get_all_quotes(self, status: Optional[str] = None) -> List[Dict[str, Any]]:
        """جلب طلبات عروض الأسعار للإدارة."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = "SELECT * FROM PublicQuotes WHERE 1=1"
                params = []
                if status:
                    query += " AND status = %s"
                    params.append(status)
                query += " ORDER BY id DESC"
                cursor.execute(query, tuple(params))
                quotes = cursor.fetchall()
                for q in quotes:
                    if q.get("waste_types_selected") and isinstance(q["waste_types_selected"], str):
                        try:
                            q["waste_types_selected"] = json.loads(q["waste_types_selected"])
                        except Exception:
                            pass
                return quotes
        except Exception as e:
            logger.error(f"Error listing quotes: {e}")
            return []
