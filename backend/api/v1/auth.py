"""
api/v1/auth.py
--------------
مسارات توثيق الهوية، تسجيل الدخول، استخراج الملف الشخصي وتغيير كلمة المرور.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from core.security import create_access_token, create_refresh_token, get_current_user
from database import data_manager
from schemas.auth import LoginRequest, TokenResponse, PasswordChangeRequest, UserResponse

router = APIRouter(prefix="/auth", tags=["المصادقة والحسابات (Authentication)"])


@router.post("/login", response_model=TokenResponse, summary="تسجيل الدخول واستخراج رموز JWT")
def login(credentials: LoginRequest):
    """
    تسجيل الدخول باستخدام اسم المستخدم أو البريد الإلكتروني وكلمة المرور.
    """
    user = data_manager.users.authenticate(
        username_or_email=credentials.username_or_email,
        password=credentials.password,
    )
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="اسم المستخدم أو كلمة المرور غير صحيحة",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = str(user["id"])
    access_token = create_access_token({"sub": user_id, "role": user["role"], "username": user["username"]})
    refresh_token = create_refresh_token({"sub": user_id})

    # تحويل الصلاحيات إلى كائن منظم
    user["permissions"] = data_manager.users.parse_permissions(user.get("permissions"))

    # تسجيل عملية الدخول
    data_manager.system_logs.log_event(
        action="LOGIN_SUCCESS",
        resource_type="User",
        resource_id=user["id"],
        user_id=user["id"],
        details={"username": user["username"], "role": user["role"]},
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": user,
    }


@router.get("/me", summary="بيانات المستخدم الحالي المسجل")
def get_current_user_profile(current_user: dict = Depends(get_current_user)):
    """جلب بيانات الحساب والصلاحيات والمنشأة المرتبطة بالمستخدم الحالي."""
    current_user["permissions"] = data_manager.users.parse_permissions(current_user.get("permissions"))
    return current_user


@router.post("/change-password", summary="تغيير كلمة المرور")
def change_password(
    data: PasswordChangeRequest,
    current_user: dict = Depends(get_current_user),
):
    """تغيير كلمة المرور الخاصة بالمستخدم الحالي بعد مطابقة القديمة."""
    # التحقق من كلمة المرور القديمة
    auth_check = data_manager.users.authenticate(current_user["username"], data.old_password)
    if not auth_check:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="كلمة المرور القديمة غير صحيحة")

    success = data_manager.users.change_password(current_user["id"], data.new_password)
    if not success:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل تحديث كلمة المرور")

    data_manager.system_logs.log_event(
        action="PASSWORD_CHANGED",
        resource_type="User",
        resource_id=current_user["id"],
        user_id=current_user["id"],
    )
    return {"message": "تم تغيير كلمة المرور بنجاح"}
