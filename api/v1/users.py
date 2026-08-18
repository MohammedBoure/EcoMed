"""
api/v1/users.py
---------------
إدارة حسابات المستخدمين والصلاحيات للمشرفين والمسؤولين.
"""

import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from core.security import get_current_user, require_roles
from database import data_manager
from schemas.auth import UserCreate, UserUpdate, UserResponse, AdminResetPasswordRequest

router = APIRouter(prefix="/users", tags=["إدارة المستخدمين والصلاحيات (Users)"])


@router.get("", summary="جلب قائمة المستخدمين (للمشرفين فقط)")
def list_users(
    role: Optional[str] = None,
    client_id: Optional[int] = None,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    users = data_manager.users.get_all_users(role=role, client_id=client_id)
    for u in users:
        u["permissions"] = data_manager.users.parse_permissions(u.get("permissions"))
    return users


@router.post("", summary="إضافة مستخدم جديد للنظام (Admin فقط)")
def create_user(
    user_data: UserCreate,
    current_user: dict = Depends(require_roles(["Admin"])),
):
    existing = data_manager.users.get_user_by_username(user_data.username)
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="اسم المستخدم مسجل مسبقاً")

    perms_str = json.dumps(user_data.permissions or {}, ensure_ascii=False)
    new_id = data_manager.users.add_user(
        username=user_data.username,
        password=user_data.password,
        full_name=user_data.full_name,
        role=user_data.role,
        email=user_data.email,
        phone=user_data.phone,
        client_id=user_data.client_id,
        permissions=perms_str,
    )
    if not new_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل إنشاء المستخدم")

    data_manager.system_logs.log_event(
        action="USER_CREATED",
        resource_type="User",
        resource_id=new_id,
        user_id=current_user["id"],
        details={"username": user_data.username, "role": user_data.role},
    )
    return {"message": "تم إنشاء حساب المستخدم بنجاح", "user_id": new_id}


@router.get("/{user_id}", summary="جلب تفاصيل مستخدم محدد")
def get_user_details(
    user_id: int,
    current_user: dict = Depends(get_current_user),
):
    # السماح للمستخدم برؤية حسابه أو للمشرف برؤية أي حساب
    if current_user["role"] != "Admin" and current_user["id"] != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول لهذا الحساب")

    user = data_manager.users.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="المستخدم غير موجود")

    user["permissions"] = data_manager.users.parse_permissions(user.get("permissions"))
    return user


@router.put("/{user_id}", summary="تعديل بيانات المستخدم")
def update_user_details(
    user_id: int,
    user_data: UserUpdate,
    current_user: dict = Depends(require_roles(["Admin"])),
):
    perms_str = json.dumps(user_data.permissions, ensure_ascii=False) if user_data.permissions is not None else None
    success = data_manager.users.update_user(
        user_id=user_id,
        full_name=user_data.full_name,
        email=user_data.email,
        phone=user_data.phone,
        role=user_data.role,
        is_active=user_data.is_active,
        permissions=perms_str,
        client_id=user_data.client_id,
    )
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="فشل تحديث بيانات المستخدم")

    data_manager.system_logs.log_event(
        action="USER_UPDATED",
        resource_type="User",
        resource_id=user_id,
        user_id=current_user["id"],
    )
    return {"message": "تم تحديث المستخدم بنجاح"}


@router.post("/{user_id}/reset-password", summary="إعادة تعيين كلمة مرور المستخدم بواسطة المشرف")
def admin_reset_password(
    user_id: int,
    data: AdminResetPasswordRequest,
    current_user: dict = Depends(require_roles(["Admin"])),
):
    user = data_manager.users.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="المستخدم غير موجود")

    success = data_manager.users.change_password(user_id, data.new_password)
    if not success:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل إعادة تعيين كلمة المرور")

    data_manager.system_logs.log_event(
        action="PASSWORD_RESET_BY_ADMIN",
        resource_type="User",
        resource_id=user_id,
        user_id=current_user["id"],
        details={"target_username": user["username"]},
    )
    return {"message": f"تم تعيين كلمة المرور الجديدة للمستخدم {user['username']} بنجاح"}
