"""
database/base/connection.py
---------------------------
إدارة مجمّع الاتصالات عالي الأداء (Resilient Dynamic Connection Pool) مع دعم MySQL و SQLite3.
مسؤول عن إنشاء الجلسات وإدارتها بأمان وبسرعة فائقة دون استنفاد الموارد.
"""

import os
import queue
import logging
import threading
import urllib.parse
import sqlite3
from contextlib import contextmanager
from typing import Generator, Dict, Any, Optional

try:
    import mysql.connector
    _HAS_MYSQL = True
except ImportError:
    _HAS_MYSQL = False

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from dotenv import load_dotenv

from .config import get_external_path
from .sqlite_adapter import SQLiteConnectionWrapper

logger = logging.getLogger("ECOMED_DB")


class ResilientDynamicPool:
    """
    مجمّع اتصالات ذكي وعالي المرونة يدعم كلاً من MySQL و SQLite3:
    - ينشئ الاتصالات عند الطلب دون إبطاء الإقلاع (Lazy On-Demand).
    - يتوسع ديناميكياً حتى الحد الأقصى (max_size) عند وصول طلبات متزامنة في نفس اللحظة.
    - يحتوي على آلية انتظار آمنة عبر Thread-Safe Queue تمنع حدوث خطأ 'Pool Exhausted'.
    - يفحص الاتصال تلقائياً ويعيد بناء الاتصالات المنقطعة (Self-Healing).
    """

    def __init__(self, db_config: Dict[str, Any], min_size: int = 5, max_size: int = 35, timeout: float = 12.0):
        self.db_config = db_config
        self.min_size = min_size
        self.max_size = max_size
        self.timeout = timeout
        self._pool_queue: queue.Queue = queue.Queue(maxsize=max_size)
        self._lock = threading.Lock()
        self._total_connections = 0
        self.is_sqlite = (
            db_config.get("engine", "").lower() == "sqlite"
            or not _HAS_MYSQL
        )

    def _create_raw_connection(self):
        """إنشاء اتصال مباشر جديد بقاعدة البيانات (MySQL أو SQLite)."""
        if self.is_sqlite:
            db_file = self.db_config.get("sqlite_path", get_external_path("ecomed.db"))
            raw = sqlite3.connect(db_file, check_same_thread=False, timeout=15.0)
            return SQLiteConnectionWrapper(raw)

        clean_cfg = {k: v for k, v in self.db_config.items() if k not in ("pool_name", "pool_size", "engine", "sqlite_path")}
        clean_cfg["use_pure"] = True
        clean_cfg.setdefault("connection_timeout", 5)
        clean_cfg.setdefault("autocommit", False)
        return mysql.connector.connect(**clean_cfg)

    def get_connection(self):
        """الحصول على اتصال متاح أو إنشاء اتصال إضافي حتى الحد الأقصى."""
        while True:
            try:
                conn = self._pool_queue.get_nowait()
                try:
                    if conn.is_connected():
                        return conn
                except Exception:
                    pass
                try:
                    conn.close()
                except Exception:
                    pass
                with self._lock:
                    self._total_connections = max(0, self._total_connections - 1)
            except queue.Empty:
                break

        with self._lock:
            if self._total_connections < self.max_size:
                try:
                    conn = self._create_raw_connection()
                    self._total_connections += 1
                    return conn
                except Exception as err:
                    # إذا فشل MySQL لأي سبب -> التحويل التلقائي لـ SQLite كـ Fallback فوري
                    if not self.is_sqlite:
                        logger.warning(f"⚠️ MySQL connection failed ({err}), falling back to SQLite3...")
                        self.is_sqlite = True
                        conn = self._create_raw_connection()
                        self._total_connections += 1
                        return conn
                    logger.error(f"❌ Failed creating DB connection: {err}")
                    raise

        try:
            conn = self._pool_queue.get(timeout=self.timeout)
            if not conn.is_connected():
                conn = self._create_raw_connection()
            return conn
        except queue.Empty:
            logger.error(f"❌ Pool timeout ({self.timeout}s): all {self.max_size} connections busy.")
            raise Exception("Connection pool queue timeout; server busy")

    def release_connection(self, conn: Optional[Any]) -> None:
        """إرجاع الاتصال إلى المجمّع لإعادة استخدامه فوراً."""
        if not conn:
            return

        try:
            if conn.is_connected():
                try:
                    self._pool_queue.put_nowait(conn)
                    return
                except queue.Full:
                    pass
        except Exception:
            pass

        try:
            conn.close()
        except Exception:
            pass
        with self._lock:
            self._total_connections = max(0, self._total_connections - 1)


class ConnectionManager:
    """
    يدير مجمّع الاتصالات ومحرك SQLAlchemy لنظام معالجة النفايات الطبية بأداء عالي.
    """

    _pool: Optional[ResilientDynamicPool] = None
    _engine: Optional[Engine] = None

    def __init__(self, db_config: Dict[str, Any]):
        self.db_config = db_config
        self._init_pool()

    def _init_pool(self) -> None:
        if ConnectionManager._pool is not None:
            return
        pool_size = int(self.db_config.get("pool_size", 5))
        max_size = max(35, pool_size * 4)
        ConnectionManager._pool = ResilientDynamicPool(
            self.db_config,
            min_size=pool_size,
            max_size=max_size,
            timeout=15.0,
        )
        engine_label = "SQLite3 (Standalone)" if ConnectionManager._pool.is_sqlite else "MySQL (Pooled)"
        logger.info(f"🚀 EcoMed Resilient Pool initialized using {engine_label} (min={pool_size}, max={max_size}).")

    @property
    def is_sqlite(self) -> bool:
        if ConnectionManager._pool:
            return ConnectionManager._pool.is_sqlite
        return False

    @property
    def engine(self) -> Engine:
        if ConnectionManager._engine is not None:
            return ConnectionManager._engine
        try:
            if self.is_sqlite:
                db_file = self.db_config.get("sqlite_path", get_external_path("ecomed.db"))
                ConnectionManager._engine = create_engine(f"sqlite:///{db_file}")
                return ConnectionManager._engine

            user = self.db_config.get("user", "root")
            password = urllib.parse.quote_plus(self.db_config.get("password", ""))
            host = self.db_config.get("host", "127.0.0.1")
            port = self.db_config.get("port", 3306)
            db_name = self.db_config.get("database", "ecomed_db")

            url = f"mysql+mysqlconnector://{user}:{password}@{host}:{port}/{db_name}"
            ConnectionManager._engine = create_engine(
                url,
                pool_size=5,
                max_overflow=20,
                pool_recycle=3600,
                pool_pre_ping=True,
            )
            logger.info("⚙️ SQLAlchemy Engine initialized successfully (on-demand).")
            return ConnectionManager._engine
        except Exception as e:
            logger.error(f"❌ Failed to create SQLAlchemy Engine: {e}")
            raise

    @contextmanager
    def get_db_connection(self) -> Generator[Any, None, None]:
        """
        مدير سياق (Context Manager) فائق الأداء والأمان.
        يقوم بعمل Commit تلقائي عند النجاح و Rollback عند حدوث أي خطأ،
        مع إرجاع الاتصال للمجمّع تلقائياً دون أي تسريب.
        """
        conn = None
        try:
            conn = ConnectionManager._pool.get_connection()
            yield conn
            conn.commit()
        except Exception as general_err:
            logger.error(f"❌ Error in DB context: {general_err}")
            if conn:
                try:
                    conn.rollback()
                except Exception:
                    pass
            raise
        finally:
            if conn:
                ConnectionManager._pool.release_connection(conn)

    def get_raw_connection(self):
        """الحصول على اتصال خام من المجمّع."""
        return ConnectionManager._pool.get_connection()


# ── دوال مساعدة مستقلة ────────────────────────────────────────────────────────

def load_db_config() -> dict:
    """قراءة إعدادات الاتصال من ملف .env مع قيم افتراضية متوازنة."""
    env_path = get_external_path(".env")
    if os.path.exists(env_path):
        load_dotenv(env_path)

    return {
        "engine": os.getenv("DB_ENGINE", "mysql"),
        "host": os.getenv("DB_HOST", "127.0.0.1"),
        "user": os.getenv("DB_USER", "root"),
        "password": os.getenv("DB_PASSWORD", "root"),
        "database": os.getenv("DB_NAME", "ecomed_db"),
        "port": int(os.getenv("DB_PORT", 3306)),
        "pool_name": os.getenv("DB_POOL_NAME", "ecomed_pool"),
        "pool_size": int(os.getenv("DB_POOL_SIZE", 5)),
        "sqlite_path": os.getenv("SQLITE_PATH", get_external_path("ecomed.db")),
        "charset": "utf8mb4",
        "collation": "utf8mb4_unicode_ci",
        "connection_timeout": 5,
    }


def ensure_database_exists(db_config: dict) -> None:
    """
    التحقق من وجود قاعدة البيانات وإنشاؤها إن لم تكن موجودة.
    """
    if db_config.get("engine", "").lower() == "sqlite" or not _HAS_MYSQL:
        return

    conn_cfg = {k: v for k, v in db_config.items() if k not in ("database", "pool_name", "pool_size", "engine", "sqlite_path")}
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
    except Exception as err:
        logger.warning(f"Note verifying database `{db_name}` (will fallback to SQLite if needed): {err}")
