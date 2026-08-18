"""
database/system_log_manager.py
------------------------------
إدارة سجلات التدقيق والمراقبة الأمنية (Audit Logs) لجميع العمليات الحساسة.
"""

import json
import logging
from typing import List, Dict, Optional, Any

logger = logging.getLogger("ECOMED_DB")


class SystemLogManager:
    """
    مسؤول عن تسجيل حركات النظام (Audit Trails) لضمان الشفافية والأمان والامتثال الرقابي.
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def log_event(
        self,
        action: str,
        resource_type: str,
        resource_id: Optional[int] = None,
        user_id: Optional[int] = None,
        details: Optional[Dict[str, Any]] = None,
        ip_address: Optional[str] = None,
    ) -> bool:
        """تسجيل حركة أو تعديل في النظام."""
        try:
            details_json = json.dumps(details or {}, ensure_ascii=False)
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO AuditLogs (user_id, action, resource_type, resource_id, details, ip_address)
                    VALUES (%s, %s, %s, %s, %s, %s)
                """
                cursor.execute(query, (user_id, action, resource_type, resource_id, details_json, ip_address))
                return True
        except Exception as e:
            logger.error(f"Failed to write audit log: {e}")
            return False

    def get_logs(self, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        """جلب أحدث سجلات النظام."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT al.*, u.username, u.full_name
                    FROM AuditLogs al
                    LEFT JOIN Users u ON al.user_id = u.id
                    ORDER BY al.created_at DESC
                    LIMIT %s OFFSET %s
                """
                cursor.execute(query, (limit, offset))
                logs = cursor.fetchall()
                for log in logs:
                    if log.get("details") and isinstance(log["details"], str):
                        try:
                            log["details"] = json.loads(log["details"])
                        except Exception:
                            pass
                return logs
        except Exception as e:
            logger.error(f"Error reading audit logs: {e}")
            return []
