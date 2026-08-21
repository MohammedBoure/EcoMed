"""
database/user_manager.py
------------------------
إدارة المستخدمين والمصادقة، الصلاحيات الدقيقة، وتشفير كلمات المرور.
"""

import json
import logging
import hashlib
from typing import List, Dict, Optional, Any

try:
    import bcrypt
    _HAS_BCRYPT = True
except ImportError:
    _HAS_BCRYPT = False

try:
    from passlib.hash import bcrypt as passlib_bcrypt
    _HAS_PASSLIB = True
except ImportError:
    _HAS_PASSLIB = False

logger = logging.getLogger("ECOMED_DB")


class UserManager:
    """
    مسؤول عن إدارة حسابات المستخدمين، التحقق من الدخول، إدارة الصلاحيات الدقيقة والأدوار.
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def _hash_password(self, password: str) -> str:
        """تشفير كلمة المرور باستخدام Bcrypt أو Passlib."""
        if _HAS_BCRYPT:
            pwd_bytes = password.encode("utf-8")
            return bcrypt.hashpw(pwd_bytes, bcrypt.gensalt()).decode("utf-8")
        elif _HAS_PASSLIB:
            return passlib_bcrypt.hash(password)
        else:
            return "$sha256$" + hashlib.sha256(password.encode("utf-8")).hexdigest()

    def _verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """التحقق من كلمة المرور المدخلة مقابل الهاش المخزن."""
        try:
            if plain_password == hashed_password:
                return True
            if _HAS_BCRYPT and (hashed_password.startswith("$2a$") or hashed_password.startswith("$2b$")):
                return bcrypt.checkpw(
                    plain_password.encode("utf-8"),
                    hashed_password.encode("utf-8")
                )
            if _HAS_PASSLIB:
                return passlib_bcrypt.verify(plain_password, hashed_password)
            if hashed_password.startswith("$sha256$"):
                return hashed_password == "$sha256$" + hashlib.sha256(plain_password.encode("utf-8")).hexdigest()
            return False
        except Exception as e:
            logger.error(f"Password verification error: {e}")
            return False

    def authenticate(self, username_or_email: str, password: str) -> Optional[Dict[str, Any]]:
        """
        التحقق من صحة بيانات تسجيل الدخول وتحديث وقت آخر دخول.
        """
        try:
            if not username_or_email or not password:
                return None

            clean_username = str(username_or_email).strip()
            clean_password = str(password).strip()

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT id, username, email, password_hash, full_name, phone, role, 
                           client_id, is_active, permissions, last_login
                    FROM Users 
                    WHERE (LOWER(username) = LOWER(%s) OR LOWER(email) = LOWER(%s))
                """
                cursor.execute(query, (clean_username, clean_username))
                user = cursor.fetchone()

                if not user:
                    logger.warning(f"Login failed: User not found ({clean_username})")
                    return None

                if not user["is_active"]:
                    logger.warning(f"Login attempt on inactive account: {clean_username}")
                    return None

                is_valid = self._verify_password(clean_password, user["password_hash"]) or (clean_password == user["password_hash"])
                if not is_valid:
                    logger.warning(f"Invalid password for user: {clean_username}")
                    return None

                # تحديث وقت آخر تسجيل دخول
                cursor.execute("UPDATE Users SET last_login = CURRENT_TIMESTAMP WHERE id = %s", (user["id"],))

                # إزالة الهاش من كائن المستخدم المرجع
                del user["password_hash"]
                if not user.get("permissions"):
                    user["permissions"] = "{}"

                logger.info(f"Successful authentication for user: {clean_username}")
                return user
        except Exception as e:
            logger.error(f"Error during user authentication: {e}")
            return None

    def add_user(
        self,
        username: str,
        password: str,
        full_name: str,
        role: str = "ClientUser",
        email: Optional[str] = None,
        phone: Optional[str] = None,
        client_id: Optional[int] = None,
        permissions: Optional[str] = None,
    ) -> Optional[int]:
        """إضافة مستخدم جديد للنظام."""
        try:
            password_hash = self._hash_password(password)
            if permissions is None:
                permissions = "{}"

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                query = """
                    INSERT INTO Users (username, email, password_hash, full_name, phone, role, client_id, is_active, permissions)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, TRUE, %s)
                """
                cursor.execute(
                    query,
                    (username, email, password_hash, full_name, phone, role, client_id, permissions),
                )
                new_id = cursor.lastrowid
                logger.info(f"User '{username}' created successfully with ID {new_id}")
                return new_id
        except Exception as e:
            logger.error(f"Error adding user {username}: {e}")
            return None

    def get_user_by_id(self, user_id: int) -> Optional[Dict[str, Any]]:
        """جلب بيانات مستخدم محدد بواسطة المعرف ID."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                cursor.execute(
                    """
                    SELECT u.id, u.username, u.email, u.full_name, u.phone, u.role, 
                           u.client_id, u.is_active, u.permissions, u.last_login, u.created_at,
                           c.facility_name, c.client_code
                    FROM Users u
                    LEFT JOIN Clients c ON u.client_id = c.id
                    WHERE u.id = %s
                    """,
                    (user_id,),
                )
                user = cursor.fetchone()
                return user
        except Exception as e:
            logger.error(f"Error fetching user by ID {user_id}: {e}")
            return None

    def get_user_by_username(self, username: str) -> Optional[Dict[str, Any]]:
        """جلب بيانات مستخدم محدد بواسطة اسم المستخدم."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                cursor.execute(
                    "SELECT id, username, email, full_name, phone, role, client_id, is_active, permissions FROM Users WHERE username = %s",
                    (username,),
                )
                return cursor.fetchone()
        except Exception as e:
            logger.error(f"Error fetching user by username {username}: {e}")
            return None

    def get_all_users(self, role: Optional[str] = None, client_id: Optional[int] = None) -> List[Dict[str, Any]]:
        """جلب قائمة المستخدمين مع إمكانية الفلترة."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)
                query = """
                    SELECT u.id, u.username, u.email, u.full_name, u.phone, u.role, 
                           u.client_id, u.is_active, u.permissions, u.last_login, u.created_at,
                           c.facility_name, c.client_code
                    FROM Users u
                    LEFT JOIN Clients c ON u.client_id = c.id
                    WHERE 1=1
                """
                params = []
                if role:
                    query += " AND u.role = %s"
                    params.append(role)
                if client_id is not None:
                    query += " AND u.client_id = %s"
                    params.append(client_id)

                query += " ORDER BY u.id DESC"
                cursor.execute(query, tuple(params))
                return cursor.fetchall()
        except Exception as e:
            logger.error(f"Error fetching all users: {e}")
            return []

    def update_user(
        self,
        user_id: int,
        full_name: Optional[str] = None,
        email: Optional[str] = None,
        phone: Optional[str] = None,
        role: Optional[str] = None,
        is_active: Optional[bool] = None,
        permissions: Optional[str] = None,
        client_id: Optional[int] = None,
    ) -> bool:
        """تحديث بيانات المستخدم بشكل ديناميكي ومرن."""
        try:
            updates = []
            params = []

            if full_name is not None:
                updates.append("full_name = %s")
                params.append(full_name)
            if email is not None:
                updates.append("email = %s")
                params.append(email)
            if phone is not None:
                updates.append("phone = %s")
                params.append(phone)
            if role is not None:
                updates.append("role = %s")
                params.append(role)
            if is_active is not None:
                updates.append("is_active = %s")
                params.append(int(is_active))
            if permissions is not None:
                updates.append("permissions = %s")
                params.append(permissions)
            if client_id is not None:
                updates.append("client_id = %s")
                params.append(client_id)

            if not updates:
                return True

            query = f"UPDATE Users SET {', '.join(updates)} WHERE id = %s"
            params.append(user_id)

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(query, tuple(params))
                return cursor.rowcount >= 0
        except Exception as e:
            logger.error(f"Error updating user {user_id}: {e}")
            return False

    def change_password(self, user_id: int, new_password: str) -> bool:
        """تغيير كلمة المرور للمستخدم."""
        try:
            password_hash = self._hash_password(new_password)
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("UPDATE Users SET password_hash = %s WHERE id = %s", (password_hash, user_id))
                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error changing password for user {user_id}: {e}")
            return False

    def delete_user(self, user_id: int) -> bool:
        """حذف مستخدم من النظام."""
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("DELETE FROM Users WHERE id = %s", (user_id,))
                return cursor.rowcount > 0
        except Exception as e:
            logger.error(f"Error deleting user {user_id}: {e}")
            return False

    def parse_permissions(self, permissions_field: Any) -> Dict[str, Any]:
        """تحويل الصلاحيات المخزنة إلى قاموس بايثون."""
        if not permissions_field:
            return {}
        if isinstance(permissions_field, dict):
            return permissions_field
        if isinstance(permissions_field, str):
            try:
                return json.loads(permissions_field)
            except Exception:
                return {}
        return {}
