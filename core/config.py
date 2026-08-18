"""
core/config.py
--------------
إعدادات التطبيق العامة باستخدام Pydantic Settings لقراءة متغيرات البيئة بمرونة وأمان.
"""

import os
from typing import List, Union
from pydantic import AnyHttpUrl, validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # الخادم والتطبيق
    PROJECT_NAME: str = "EcoMed - Medical & Pharmaceutical Waste Management Platform"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    SERVER_HOST: str = "0.0.0.0"
    SERVER_PORT: int = 8000

    # أمان JWT
    SECRET_KEY: str = "ecomed_super_secret_jwt_key_change_in_production_2026_x9f83j!a"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS إعدادات للواجهات الخارجية وتطبيقات React
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]

    # بيانات المنشأة والاعتماد (Jijel, Algeria)
    FACILITY_NAME: str = "منشأة معالجة وحرق النفايات الطبية والصيدلانية - جيجل"
    FACILITY_CODE: str = "ECO-DZ-18-01"
    FACILITY_REGION: str = "Jijel, Algeria"
    FACILITY_MINISTRY_PERMIT: str = "DEC-ENV-2024-18-0994"
    INCINERATOR_MODEL: str = "Pyrotec Dual-Chamber High-Temp Incinerator (+1200°C)"

    class Config:
        case_sensitive = True
        env_file = ".env"
        extra = "allow"


settings = Settings()
