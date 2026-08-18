"""
database/certificate_manager.py
--------------------------------
إدارة شهادات الإتلاف والحرق الرسمية (Certificats d'incinération / destruction)
المزودة برمز QR Code مشفر ورمز تحقق فريد لمفتشي الصحة والبيئة.
"""

import hashlib
import logging
import secrets
from typing import List, Dict, Optional, Any
from datetime import datetime, date

logger = logging.getLogger("ECOMED_DB")


class CertificateManager:
    """
    مسؤول عن توليد شهادات الإتلاف الرسمية والتحقق الفوري من مصداقيتها عبر رمز QR المشفر.
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def generate_certificate_number(self) -> str:
        """توليد رقم شهادة إتلاف تسلسلي مميز (مثال: CERT-INC-2026-00892)."""
        current_year = datetime.now().year
        prefix = f"CERT-INC-{current_year}-"
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT certificate_number FROM DestructionCertificates WHERE certificate_number LIKE %s ORDER BY id DESC LIMIT 1",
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
            logger.error(f"Error generating certificate number: {e}")
            import random
            return f"{prefix}{random.randint(10000, 99999)}"

    def _generate_verification_token(self, client_id: int, bsd_id: int, cert_number: str) -> str:
        """توليد رمز تحقق مشفر عالي الأمان (SHA-256 Hash + Salt) لمنع التزوير."""
        raw_token = f"{cert_number}|{client_id}|{bsd_id}|{datetime.now().isoformat()}|{secrets.token_hex(16)}"
        return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()

    def issue_certificate(
        self,
        client_id: int,
        treatment_batch_id: int,
        bsd_id: int,
        total_weight_kg: float,
        waste_description: str,
        issued_by_user_id: Optional[int] = None,
        base_verification_url: str = "https://ecomed-dz.com/verify-certificate",
    ) -> Optional[int]:
        """
        إصدار شهادة إتلاف رسمية جديدة وتوليد رمز التحقق ورمز الـ QR المشفر.
        """
        try:
            cert_number = self.generate_certificate_number()
            verification_token = self._generate_verification_token(client_id, bsd_id, cert_number)
            qr_payload = f"{base_verification_url}?token={verification_token}&cert={cert_number}"

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO DestructionCertificates (
                        certificate_number, client_id, treatment_batch_id, bsd_id,
                        issue_date, total_weight_kg, waste_description, verification_token,
                        qr_code_payload, status, issued_by_user_id
                    ) VALUES (%s, %s, %s, %s, CURRENT_DATE(), %s, %s, %s, %s, 'VALID', %s)
                """
                cursor.execute(
                    query,
                    (
                        cert_number,
                        client_id,
                        treatment_batch_id,
                        bsd_id,
                        total_weight_kg,
                        waste_description,
                        verification_token,
                        qr_payload,
                        issued_by_user_id,
                    ),
                )
                cert_id = cursor.lastrowid
                logger.info(f"Destruction Certificate '{cert_number}' issued successfully for client {client_id}")
                return cert_id
        except Exception as e:
            logger.error(f"Error issuing destruction certificate: {e}")
            return None

    def verify_certificate_by_token(self, verification_token: str) -> Optional[Dict[str, Any]]:
        """
        التحقق الفوري من صحة شهادة الإتلاف بواسطة مفتشي وزارة البيئة أو الصحة،
        مع زيادة عداد المعاينات وتحديث تاريخ الفحص.
        """
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT cert.*,
                           c.facility_name, c.client_code, c.facility_type, c.license_number, c.director_name,
                           c.city AS facility_city, c.state_wilaya,
                           bsd.bsd_number, bsd.pickup_datetime, bsd.certified_weight_kg, bsd.client_supervisor_name,
                           tb.batch_number, tb.start_time AS incineration_time, tb.secondary_chamber_avg_temp,
                           wt.name_ar AS waste_type_name_ar, wt.name_fr AS waste_type_name_fr, wt.hazard_level,
                           u.full_name AS issuer_name
                    FROM DestructionCertificates cert
                    JOIN Clients c ON cert.client_id = c.id
                    JOIN BordereauxSuivi bsd ON cert.bsd_id = bsd.id
                    JOIN TreatmentBatches tb ON cert.treatment_batch_id = tb.id
                    JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
                    LEFT JOIN Users u ON cert.issued_by_user_id = u.id
                    WHERE cert.verification_token = %s
                """
                cursor.execute(query, (verification_token,))
                certificate = cursor.fetchone()

                if certificate:
                    # تسجيل المعاينة وتحديث العداد
                    cursor.execute(
                        """
                        UPDATE DestructionCertificates 
                        SET inspector_views_count = inspector_views_count + 1,
                            last_inspected_at = CURRENT_TIMESTAMP
                        WHERE id = %s
                        """,
                        (certificate["id"],),
                    )
                    return certificate
                return None
        except Exception as e:
            logger.error(f"Error verifying certificate token: {e}")
            return None

    def get_certificate_by_id(self, cert_id: int) -> Optional[Dict[str, Any]]:
        """جلب بيانات الشهادة بواسطة المعرف ID."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT cert.*,
                           c.facility_name, c.client_code, c.facility_type, c.director_name, c.city,
                           bsd.bsd_number, bsd.pickup_datetime, bsd.certified_weight_kg,
                           tb.batch_number, tb.secondary_chamber_avg_temp,
                           wt.name_ar AS waste_type_name_ar, wt.name_fr AS waste_type_name_fr
                    FROM DestructionCertificates cert
                    JOIN Clients c ON cert.client_id = c.id
                    JOIN BordereauxSuivi bsd ON cert.bsd_id = bsd.id
                    JOIN TreatmentBatches tb ON cert.treatment_batch_id = tb.id
                    JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
                    WHERE cert.id = %s
                """
                cursor.execute(query, (cert_id,))
                return cursor.fetchone()
        except Exception as e:
            logger.error(f"Error fetching certificate {cert_id}: {e}")
            return None

    def get_client_certificates(self, client_id: int, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        """جلب الأرشيف الكامل لشهادات الإتلاف المعتمدة للعيادة أو المخبر."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT cert.*, bsd.bsd_number, tb.batch_number, wt.name_ar AS waste_type_name_ar
                    FROM DestructionCertificates cert
                    JOIN BordereauxSuivi bsd ON cert.bsd_id = bsd.id
                    JOIN TreatmentBatches tb ON cert.treatment_batch_id = tb.id
                    JOIN WasteTypes wt ON bsd.waste_type_id = wt.id
                    WHERE cert.client_id = %s
                    ORDER BY cert.issue_date DESC, cert.id DESC
                    LIMIT %s OFFSET %s
                """
                cursor.execute(query, (client_id, limit, offset))
                return cursor.fetchall()
        except Exception as e:
            logger.error(f"Error fetching client certificates for {client_id}: {e}")
            return []
