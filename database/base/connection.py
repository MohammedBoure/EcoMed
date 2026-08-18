"""
database/base/connection.py
---------------------------
إدارة Connection Pool (mysql-connector) ومحرك SQLAlchemy.
مسؤول حصرياً عن الاتصال بقاعدة بيانات MySQL وإنشاء الجلسات وإدارتها بأمان وبأعلى أداء ممكن.
"""

import os
import logging
import urllib.parse
from contextlib import contextmanager
from typing import Generator, Dict, Any, Optional

import mysql.connector
from mysql.connector import pooling
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from dotenv import load_dotenv

from .config import get_external_path

logger = logging.getLogger("ECOMED_DB")


class ConnectionManager:
    """
    يدير Connection Pool و SQLAlchemy Engine لنظام معالجة النفايات الطبية بأداء عالي.
    يُستخدم داخل كلاس Database فقط لضمان سلامة الجلسات وإعادة استخدام الاتصالات.
    """

    _pool: Optional[pooling.MySQLConnectionPool] = None
    _engine: Optional[Engine] = None

    def __init__(self, db_config: Dict[str, Any]):
        self.db_config = db_config
        self._init_pool()

    # ── Connection Pool (سريع وخفيف) ──────────────────────────────────────────
    def _init_pool(self) -> None:
        if ConnectionManager._pool is not None:
            return
        try:
            pool_name = self.db_config.get("pool_name", "ecomed_pool")
            pool_size = int(self.db_config.get("pool_size", 5))
            
            clean_cfg = {k: v for k, v in self.db_config.items() if k not in ("pool_name", "pool_size")}
            clean_cfg.setdefault("connection_timeout", 5)
            
            ConnectionManager._pool = pooling.MySQLConnectionPool(
                pool_name=pool_name,
                pool_size=pool_size,
                pool_reset_session=True,
                use_pure=True,
                autocommit=False,
                **clean_cfg,
            )
            logger.info(f"🚀 MySQL Connection Pool '{pool_name}' initialized with size {pool_size}.")
        except Exception as e:
            logger.error(f"❌ Failed to initialize MySQL Connection Pool: {e}")
            raise

    # ── SQLAlchemy Engine (تحميل كسول عند الطلب Lazy) ─────────────────────────
    @property
    def engine(self) -> Engine:
        if ConnectionManager._engine is not None:
            return ConnectionManager._engine
        try:
            user = self.db_config.get("user", "root")
            password = urllib.parse.quote_plus(self.db_config.get("password", ""))
            host = self.db_config.get("host", "127.0.0.1")
            port = self.db_config.get("port", 3306)
            db_name = self.db_config.get("database", "ecomed_db")

            url = f"mysql+mysqlconnector://{user}:{password}@{host}:{port}/{db_name}"
            ConnectionManager._engine = create_engine(
                url,
                pool_size=5,
                max_overflow=10,
                pool_recycle=3600,
                pool_pre_ping=True,
            )
            logger.info("⚙️ SQLAlchemy Engine initialized successfully (on-demand).")
            return ConnectionManager._engine
        except Exception as e:
            logger.error(f"❌ Failed to create SQLAlchemy Engine: {e}")
            raise

    # ── Context Manager (Safe Connection with Auto-Commit / Rollback) ───────────
    @contextmanager
    def get_db_connection(self) -> Generator[mysql.connector.connection.MySQLConnection, None, None]:
        """
        مدير سياق (Context Manager) آمن وعالي الأداء لجلسات قاعدة البيانات.
        يقوم بعمل Commit تلقائي عند النجاح و Rollback عند حدوث أي خطأ،
        مع إعادة الاتصال تلقائياً للـ Pool في كتلة finally.
        """
        conn = None
        try:
            conn = ConnectionManager._pool.get_connection()
            yield conn
            conn.commit()
        except mysql.connector.Error as err:
            logger.error(f"❌ Database error encountered: {err}")
            if conn:
                try:
                    conn.rollback()
                except Exception as rollback_err:
                    logger.error(f"Failed to rollback connection: {rollback_err}")
            raise
        except Exception as general_err:
            logger.error(f"❌ Unexpected error in DB context: {general_err}")
            if conn:
                try:
                    conn.rollback()
                except Exception:
                    pass
            raise
        finally:
            if conn and conn.is_connected():
                conn.close()

    def get_raw_connection(self):
        """
        الحصول على اتصال خام مباشر من الـ Pool (المستدعي مسؤول عن إغلاقه `conn.close()`).
        """
        return ConnectionManager._pool.get_connection()


# ── دوال مساعدة مستقلة ────────────────────────────────────────────────────────

def load_db_config() -> dict:
    """قراءة إعدادات الاتصال من ملف .env مع قيم افتراضية متوازنة."""
    env_path = get_external_path(".env")
    if os.path.exists(env_path):
        load_dotenv(env_path)

    return {
        "host": os.getenv("DB_HOST", "127.0.0.1"),
        "user": os.getenv("DB_USER", "root"),
        "password": os.getenv("DB_PASSWORD", "root"),
        "database": os.getenv("DB_NAME", "ecomed_db"),
        "port": int(os.getenv("DB_PORT", 3306)),
        "pool_name": os.getenv("DB_POOL_NAME", "ecomed_pool"),
        "pool_size": int(os.getenv("DB_POOL_SIZE", 5)),
        "charset": "utf8mb4",
        "collation": "utf8mb4_unicode_ci",
        "connection_timeout": 5,
    }


def ensure_database_exists(db_config: dict) -> None:
    """
    التحقق من وجود قاعدة البيانات وإنشاؤها بتشفير utf8mb4_unicode_ci إن لم تكن موجودة.
    """
    conn_cfg = {k: v for k, v in db_config.items() if k not in ("database", "pool_name", "pool_size")}
    conn_cfg["use_pure"] = True
    conn_cfg.setdefault("connection_timeout", 5)
    db_name = db_config["database"]

    try:
        with mysql.connector.connect(**conn_cfg) as conn:
            cursor = conn.cursor()
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{db_name}` "
                f"CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
            )
            logger.info(f"✅ Database `{db_name}` verified/created successfully.")
    except mysql.connector.Error as err:
        logger.error(f"❌ Could not verify or create database `{db_name}`: {err}")
        raise
