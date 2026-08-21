"""
schemas/auth.py
---------------
نماذج Pydantic للتحقق من بيانات الدخول، تسجيل المستخدمين، وتحديث الصلاحيات.
"""

from typing import Optional, Dict, Any
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    username_or_email: str = Field(..., example="admin")
    password: str = Field(..., min_length=4, example="admin123")


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class PasswordChangeRequest(BaseModel):
    old_password: str
    new_password: str = Field(..., min_length=6)


class AdminResetPasswordRequest(BaseModel):
    new_password: str = Field(..., min_length=6)


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    full_name: str
    role: str = Field(default="ClientUser")
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    client_id: Optional[int] = None
    permissions: Optional[Dict[str, Any]] = None


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    permissions: Optional[Dict[str, Any]] = None
    client_id: Optional[int] = None


class UserResponse(BaseModel):
    id: int
    username: str
    full_name: str
    role: str
    email: Optional[str] = None
    phone: Optional[str] = None
    client_id: Optional[int] = None
    is_active: bool
    permissions: Optional[Any] = None
    facility_name: Optional[str] = None
    client_code: Optional[str] = None
    last_login: Optional[Any] = None
    created_at: Optional[Any] = None
