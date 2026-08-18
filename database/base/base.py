"""
database/base/base.py
---------------------
ملف التوافق وإعادة التصدير لطبقة قاعدة البيانات الأساسية.
"""

from .database import Database
from .config import (
    get_external_path,
    TABLE_IMPORT_ORDER,
    HARD_RESET_PASSWORD,
    DEFAULT_ADMIN_USERNAME,
    DEFAULT_ADMIN_PASSWORD,
    CustomJSONEncoder,
    logger,
)
from .connection import ConnectionManager, load_db_config, ensure_database_exists
from .schema_initializer import SchemaInitializer
from .backup_manager import BackupManager

__all__ = [
    "Database",
    "ConnectionManager",
    "SchemaInitializer",
    "BackupManager",
    "get_external_path",
    "TABLE_IMPORT_ORDER",
    "HARD_RESET_PASSWORD",
    "DEFAULT_ADMIN_USERNAME",
    "DEFAULT_ADMIN_PASSWORD",
    "CustomJSONEncoder",
    "load_db_config",
    "ensure_database_exists",
    "logger",
]
