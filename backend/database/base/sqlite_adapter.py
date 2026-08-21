"""
database/base/sqlite_adapter.py
-------------------------------
محول التوافقية الشامل لـ SQLite3:
يحاكي واجهة mysql-connector بالكامل مع استبدال %s بـ ? ودعم القواميس (DictCursor) والمعاملات الآمنة.
"""

import sqlite3
import re
from typing import Optional, Dict, Any, List


class SQLiteDictCursor:
    """
    مؤشر SQLite متوافق مع صيغة MySQL (DictCursor & %s Placeholders).
    """

    def __init__(self, cursor: sqlite3.Cursor):
        self._cursor = cursor

    def execute(self, query: str, params: Optional[Any] = None):
        clean_query = self._sanitize_query(query)
        if params is None:
            return self._cursor.execute(clean_query)
        
        # تحويل القوائم أو التوبلات إلى معاملات ملائمة لـ SQLite
        if isinstance(params, (list, tuple)):
            clean_params = list(params)
        elif isinstance(params, dict):
            clean_params = params
        else:
            clean_params = [params]

        return self._cursor.execute(clean_query, clean_params)

    def executemany(self, query: str, seq_of_params):
        clean_query = self._sanitize_query(query)
        return self._cursor.executemany(clean_query, seq_of_params)

    def fetchone(self) -> Optional[Dict[str, Any]]:
        row = self._cursor.fetchone()
        if not row:
            return None
        return dict(row)

    def fetchall(self) -> List[Dict[str, Any]]:
        rows = self._cursor.fetchall()
        return [dict(r) for r in rows]

    def fetchmany(self, size: int = 1) -> List[Dict[str, Any]]:
        rows = self._cursor.fetchmany(size)
        return [dict(r) for r in rows]

    @property
    def lastrowid(self) -> Optional[int]:
        return self._cursor.lastrowid

    @property
    def rowcount(self) -> int:
        return self._cursor.rowcount

    def close(self):
        try:
            self._cursor.close()
        except Exception:
            pass

    @staticmethod
    def _sanitize_query(q: str) -> str:
        """تحويل استعلام MySQL إلى استعلام متوافق مع SQLite."""
        # 1. استبدال %s بـ ?
        cleaned = re.sub(r"%s", "?", q)
        # 2. تحويل الدوال الزمنية
        cleaned = re.sub(r"\bCURRENT_DATE\(\)", "DATE('now')", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\bNOW\(\)", "DATETIME('now')", cleaned, flags=re.IGNORECASE)
        # 3. تحويل ON DUPLICATE KEY UPDATE
        cleaned = re.sub(r"\bON\s+DUPLICATE\s+KEY\s+UPDATE.*?;", ";", cleaned, flags=re.IGNORECASE | re.DOTALL)
        return cleaned


class SQLiteConnectionWrapper:
    """
    غلاف اتصال SQLite يحاكي mysql.connector.connection.MySQLConnection.
    """

    def __init__(self, raw_conn: sqlite3.Connection):
        self._conn = raw_conn
        self._conn.row_factory = sqlite3.Row
        self._is_open = True

    def cursor(self, dictionary: bool = True):
        return SQLiteDictCursor(self._conn.cursor())

    def commit(self):
        self._conn.commit()

    def rollback(self):
        self._conn.rollback()

    def close(self):
        self._is_open = False
        try:
            self._conn.close()
        except Exception:
            pass

    def is_connected(self) -> bool:
        return self._is_open

    def ping(self, reconnect: bool = False, attempts: int = 1, delay: int = 0):
        return self._is_open
