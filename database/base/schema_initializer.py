"""
database/base/schema_initializer.py
-----------------------------------
يُشغّل جميع استعلامات CREATE / ALTER / INSERT / VIEW / INDEX
لتهيئة وتحديث قاعدة البيانات تلقائياً، مع توليد المستخدم الافتراضي للإدارة.
يعتمد على بصمة التشفير (SHA256 Fingerprint) لتطبيق التغييرات فقط عند التعديل.
"""

import hashlib
import logging
from typing import List

import mysql.connector

from .config import (
    DEFAULT_ADMIN_USERNAME,
    DEFAULT_ADMIN_PASSWORD,
    DEFAULT_ADMIN_EMAIL,
)
from .tables import (
    REFERENCE_TABLE_QUERIES,
    USER_AUTH_TABLE_QUERIES,
    CLIENT_FACILITIES_TABLE_QUERIES,
    CONVENTIONS_CONTRACTS_TABLE_QUERIES,
    PICKUP_LOGISTICS_TABLE_QUERIES,
    MANIFESTS_BSD_TABLE_QUERIES,
    TREATMENT_INCINERATION_TABLE_QUERIES,
    CERTIFICATES_TABLE_QUERIES,
    FINANCE_INVOICING_TABLE_QUERIES,
    PUBLIC_QUOTES_INQUIRIES_TABLE_QUERIES,
    SEED_DATA_QUERIES,
)
from .views_indexes import VIEW_QUERIES, INDEX_QUERIES

logger = logging.getLogger("ECOMED_DB")

ALL_SCHEMA_QUERIES = (
    REFERENCE_TABLE_QUERIES
    + USER_AUTH_TABLE_QUERIES
    + CLIENT_FACILITIES_TABLE_QUERIES
    + CONVENTIONS_CONTRACTS_TABLE_QUERIES
    + PICKUP_LOGISTICS_TABLE_QUERIES
    + MANIFESTS_BSD_TABLE_QUERIES
    + TREATMENT_INCINERATION_TABLE_QUERIES
    + CERTIFICATES_TABLE_QUERIES
    + FINANCE_INVOICING_TABLE_QUERIES
    + PUBLIC_QUOTES_INQUIRIES_TABLE_QUERIES
    + SEED_DATA_QUERIES
)

SCHEMA_FINGERPRINT_KEY = "schema_fingerprint_ecomed"


class SchemaInitializer:
    """
    مسؤول عن الفحص الذاتي وتهيئة وتحديث مخطط قاعدة البيانات (Schema) تلقائياً
    عند تشغيل التطبيق دون الحاجة لتدخل يدوي.
    """

    def __init__(self, connection_manager):
        self._cm = connection_manager

    def initialize(self, force: bool = False) -> None:
        """تهيئة أو تحديث الجداول والـ Views والـ Indexes."""
        try:
            fingerprint = self._schema_fingerprint()
            with self._cm.get_db_connection() as conn:
                cursor = conn.cursor()
                if not force and self._is_schema_current(cursor, fingerprint):
                    self._create_default_admin(cursor)
                    logger.info("⚡ EcoMed Schema is up-to-date; startup checks bypassed.")
                    return

                logger.info("🔄 Schema update or initial setup required. Applying queries...")
                cursor.execute("SET FOREIGN_KEY_CHECKS = 0;")
                try:
                    self._run_queries(cursor, ALL_SCHEMA_QUERIES, "Base Schema & Tables")
                    self._run_queries(cursor, VIEW_QUERIES, "Database Views")
                    self._run_queries(cursor, INDEX_QUERIES, "Indexes", ignore_errors=True)

                    self._create_default_admin(cursor)
                    self._store_schema_fingerprint(cursor, fingerprint)
                finally:
                    cursor.execute("SET FOREIGN_KEY_CHECKS = 1;")
                    conn.commit()

                logger.info("✅ EcoMed Schema initialized/updated successfully.")
        except mysql.connector.Error as err:
            logger.error(f"❌ Failed to initialize EcoMed schema: {err}")
            raise

    @staticmethod
    def _schema_fingerprint() -> str:
        """حساب البصمة الفريدة لجميع استعلامات الـ DDL والـ Views."""
        payload = "\n".join(ALL_SCHEMA_QUERIES + VIEW_QUERIES + INDEX_QUERIES)
        return hashlib.sha256(payload.encode("utf-8")).hexdigest()

    def _is_schema_current(self, cursor, fingerprint: str) -> bool:
        """فحص ما إذا كانت بصمة المخطط الحالية مطابقة للمسجلة في AppMetadata."""
        self._ensure_metadata_table(cursor)
        cursor.execute(
            "SELECT meta_value FROM AppMetadata WHERE meta_key = %s",
            (SCHEMA_FINGERPRINT_KEY,),
        )
        row = cursor.fetchone()
        return bool(row and row[0] == fingerprint)

    @staticmethod
    def _ensure_metadata_table(cursor) -> None:
        """التأكد من وجود جدول AppMetadata لتسجيل حالة النظام."""
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS AppMetadata (
                meta_key VARCHAR(100) PRIMARY KEY,
                meta_value LONGTEXT NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
            """
        )

    @staticmethod
    def _store_schema_fingerprint(cursor, fingerprint: str) -> None:
        """تخزين بصمة المخطط المحدثة."""
        cursor.execute(
            """
            INSERT INTO AppMetadata (meta_key, meta_value)
            VALUES (%s, %s)
            ON DUPLICATE KEY UPDATE
                meta_value = VALUES(meta_value),
                updated_at = CURRENT_TIMESTAMP
            """,
            (SCHEMA_FINGERPRINT_KEY, fingerprint),
        )

    @staticmethod
    def _run_queries(cursor, queries: List[str], label: str, ignore_errors: bool = False) -> None:
        """تنفيذ قائمة من الاستعلامات مع معالجة الأخطاء."""
        logger.info(f"Executing {label} ({len(queries)} total queries)...")
        for query in queries:
            cleaned_query = query.strip()
            if not cleaned_query:
                continue
            try:
                cursor.execute(cleaned_query)
                while cursor.nextset():
                    pass
            except mysql.connector.Error as err:
                if ignore_errors:
                    continue
                # تحذيرات مكررات الـ Index أو الجداول التي تم إنشاؤها مسبقاً
                logger.warning(f"Note during {label} execution (may be already existing): {err}")

    def _create_default_admin(self, cursor) -> None:
        """إنشاء حساب المدير العام الافتراضي مع صلاحيات كاملة إذا لم يكن موجوداً."""
        try:
            # تشفير كلمة المرور الافتراضية
            import bcrypt
            pwd_bytes = DEFAULT_ADMIN_PASSWORD.encode("utf-8")
            hashed_pwd = bcrypt.hashpw(pwd_bytes, bcrypt.gensalt()).decode("utf-8")

            cursor.execute(
                """
                INSERT INTO Users (username, email, password_hash, full_name, phone, role, is_active, permissions)
                VALUES (%s, %s, %s, %s, %s, 'Admin', TRUE, %s)
                ON DUPLICATE KEY UPDATE
                    role = 'Admin',
                    is_active = TRUE;
                """,
                (
                    DEFAULT_ADMIN_USERNAME,
                    DEFAULT_ADMIN_EMAIL,
                    hashed_pwd,
                    "EcoMed System Administrator",
                    "+213 661 00 00 00",
                    '{"all": true, "manage_users": true, "manage_clients": true, "manage_pickups": true, "manage_certificates": true, "manage_finance": true, "manage_treatment": true}',
                ),
            )
        except Exception as e:
            logger.error(f"Error checking/creating default admin user: {e}")
