"""
core/security.py
----------------
آليات التشفير وتوليد وفحص رموز JWT وتوثيق الهوية وإدارة الصلاحيات (RBAC).
"""

from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, HTTPBearer, HTTPAuthorizationCredentials

from core.config import settings
from database import data_manager

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False)
http_bearer = HTTPBearer(auto_error=False)


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """توليد Access Token موقع بتشفير HS256."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def create_refresh_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """توليد Refresh Token طويل الأجل لتجديد الجلسات."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def verify_token(token: str) -> Optional[Dict[str, Any]]:
    """فحص صحة الرمز وفك تشفيره."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None


_USER_CACHE: Dict[int, tuple] = {}  # {user_id: (user_obj, expire_timestamp)}


def get_current_user(token: Optional[str] = Depends(oauth2_scheme)) -> Dict[str, Any]:
    """
    Dependency للحصول على المستخدم الحالي والتحقق من صحة حسابه وصلاحياته مع كاش ذكي للطلبات المتزامنة.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="لم يتم توثيق الهوية أو انتهت صلاحية الجلسة",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception

    payload = verify_token(token)
    if not payload:
        raise credentials_exception

    user_id = payload.get("sub")
    if not user_id:
        raise credentials_exception

    uid = int(user_id)
    now = datetime.utcnow().timestamp()

    # فحص الكاش الداخلي للطلبات المتزامنة (TTL 30 ثانية)
    if uid in _USER_CACHE:
        cached_user, expire_at = _USER_CACHE[uid]
        if now < expire_at:
            return cached_user

    user = data_manager.users.get_user_by_id(uid)
    if not user or not user.get("is_active"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="الحساب غير موجود أو تم تعطيله",
        )

    _USER_CACHE[uid] = (user, now + 30.0)
    return user


def get_optional_user(token: Optional[str] = Depends(oauth2_scheme)) -> Optional[Dict[str, Any]]:
    """Dependency اختياري للمسارات العامة التي تدعم ميزات إضافية للمسجلين."""
    if not token:
        return None
    payload = verify_token(token)
    if not payload or not payload.get("sub"):
        return None
    return data_manager.users.get_user_by_id(int(payload.get("sub")))


def require_roles(allowed_roles: List[str]):
    """
    Factory Dependency للتحقق من امتلاك المستخدم لأحد الأدوار المصرح لها.
    (مثال: require_roles(['Admin', 'PlantManager']))
    """
    def role_checker(current_user: Dict[str, Any] = Depends(get_current_user)):
        user_role = current_user.get("role")
        if user_role not in allowed_roles and user_role != "Admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"غير مصرح لك بتنفيذ هذه العملية. يتطلب أحد الأدوار: {', '.join(allowed_roles)}",
            )
        return current_user

    return role_checker
