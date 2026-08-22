"""
database/base/database.py
-------------------------
الكلاس الرئيسي Database — Singleton يجمع كل المكوّنات:
  ┌─ ConnectionManager   → Connection Pool + SQLAlchemy Engine
  ├─ SchemaInitializer   → تهيئة الجداول والـ Views والـ Indexes تلقائياً
  └─ BackupManager       → نسخ احتياطي وتصدير البيانات
"""

import logging
from typing import Tuple

from .config import (
    HARD_RESET_PASSWORD,
    get_external_path,
    logger,
)
from .connection import ConnectionManager, load_db_config, ensure_database_exists
from .schema_initializer import SchemaInitializer
from .backup_manager import BackupManager


class Database:
    """
    Singleton رئيسي للتطبيق يضمن كائن قاعدة بيانات موحد لجميع المدراء والطلبات.
    """

    _instance = None

    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        # تجنّب إعادة التهيئة عند استدعاء Database() أكثر من مرة
        if hasattr(self, "_initialized"):
            return

        db_config = load_db_config()
        ensure_database_exists(db_config)

        # ── المكوّنات الداخلية ──────────────────────────────────────────────
        self._conn_mgr = ConnectionManager(db_config)
        self._schema = SchemaInitializer(self._conn_mgr)
        self._backup = BackupManager(self._conn_mgr)

        # تهيئة أو فحص المخطط
        self._schema.initialize()
        self._initialized = True
        logger.info("🌿 EcoMed Database initialized and ready for connections.")

    @property
    def engine(self):
        """كشف كسول لـ SQLAlchemy Engine عند الحاجة فقط."""
        return self._conn_mgr.engine

    # ==========================================================
    # واجهة الاتصال (Session & Connection Context)
    # ==========================================================
    def get_db_connection(self):
        """Context manager يُعيد اتصالاً من الـ Pool مع auto-commit / auto-rollback."""
        return self._conn_mgr.get_db_connection()

    def get_raw_connection(self):
        """اتصال خام من الـ Pool (المستدعي مسؤول عن conn.close())."""
        return self._conn_mgr.get_raw_connection()

    # ==========================================================
    # واجهة النسخ الاحتياطي
    # ==========================================================
    def backup_database_json_zip(self, output_zip_path: str = "backup_ecomed.zip") -> Tuple[bool, str]:
        return self._backup.backup_database_json_zip(output_zip_path)

    def backup_database_csv(self, output_zip_path: str = "backup_csv.zip") -> Tuple[bool, str]:
        return self._backup.backup_database_csv(output_zip_path)

    # ==========================================================
    # إعادة ضبط وتفريغ قاعدة البيانات بأمان
    # ==========================================================
    def hard_reset_database(self, password: str) -> Tuple[bool, str]:
        """مسح كامل الجداول وإعادة بنائها من الصفر (يتطلب كلمة المرور الإدارية الخاصة)."""
        if password != HARD_RESET_PASSWORD:
            return False, "كلمة المرور غير صحيحة. تم إلغاء عملية التهيئة الكاملة."

        try:
            with self.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("SET FOREIGN_KEY_CHECKS = 0;")

                cursor.execute("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'")
                for (table_name, _) in cursor.fetchall():
                    cursor.execute(f"DROP TABLE IF EXISTS `{table_name}`")

                cursor.execute("SHOW FULL TABLES WHERE Table_type = 'VIEW'")
                for (view_name, _) in cursor.fetchall():
                    cursor.execute(f"DROP VIEW IF EXISTS `{view_name}`")

                cursor.execute("SET FOREIGN_KEY_CHECKS = 1;")
                conn.commit()

            self._schema.initialize(force=True)
            return True, "تم مسح جميع البيانات وإعادة تهيئة قاعدة البيانات بنجاح."
        except Exception as e:
            return False, f"حدث خطأ أثناء مسح البيانات: {e}"
