"""
api/v1/treatment.py
-------------------
مسارات إدارة دورات الحرق المزدوجة (+1200°C) وسجلات درجات الحرارة والمطابقة البيئية.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from core.security import require_roles
from database import data_manager
from schemas.treatment import (
    TreatmentBatchStartRequest,
    TreatmentBatchCompleteRequest,
    TempLogRequest,
    TreatmentBatchResponse,
)

router = APIRouter(prefix="/treatment", tags=["المعالجة والحرق الحراري (Treatment & Incineration)"])


@router.get("/batches", summary="جلب قائمة دفعات الحرق")
def list_treatment_batches(
    limit: int = Query(default=100, le=500),
    offset: int = Query(default=0, ge=0),
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    return data_manager.treatment.get_all_batches(limit=limit, offset=offset)


@router.post("/batches/start", summary="بدء دفعة حرق جديدة وربط شحنات الـ BSD")
def start_incineration_batch(
    batch_data: TreatmentBatchStartRequest,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    batch_id = data_manager.treatment.start_treatment_batch(
        operator_id=current_user["id"],
        total_waste_weight_kg=batch_data.total_waste_weight_kg,
        bsd_ids=batch_data.bsd_ids,
        incinerator_unit=batch_data.incinerator_unit,
        primary_temp=batch_data.primary_temp,
        secondary_temp=batch_data.secondary_temp,
        compliance_notes=batch_data.compliance_notes,
    )
    if not batch_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل بدء دورة الحرق")

    data_manager.system_logs.log_event(
        action="INCINERATION_STARTED",
        resource_type="TreatmentBatch",
        resource_id=batch_id,
        user_id=current_user["id"],
        details={"weight_kg": batch_data.total_waste_weight_kg, "bsd_count": len(batch_data.bsd_ids)},
    )
    return {"message": "تم بدء دورة الحرق بنجاح", "batch_id": batch_id}


@router.post("/batches/{batch_id}/complete", summary="إنهاء دورة الحرق وتسجيل الرماد والوقود")
def complete_incineration_batch(
    batch_id: int,
    complete_data: TreatmentBatchCompleteRequest,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    success = data_manager.treatment.complete_treatment_batch(
        batch_id=batch_id,
        bottom_ash_weight_kg=complete_data.bottom_ash_weight_kg,
        fuel_consumed_liters=complete_data.fuel_consumed_liters,
        final_primary_temp=complete_data.final_primary_temp,
        final_secondary_temp=complete_data.final_secondary_temp,
        compliance_notes=complete_data.compliance_notes,
    )
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="فشل إنهاء دورة الحرق")

    data_manager.system_logs.log_event(
        action="INCINERATION_COMPLETED",
        resource_type="TreatmentBatch",
        resource_id=batch_id,
        user_id=current_user["id"],
    )
    return {"message": "تم إنهاء دورة الحرق وتوثيق المعالجة بنجاح"}


@router.post("/batches/{batch_id}/log-temp", summary="تسجيل قراءة درجات حرارة غرف الفرن ونسبة الأكسجين")
def log_chamber_temperature(
    batch_id: int,
    temp_data: TempLogRequest,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    success = data_manager.treatment.log_temperature(
        batch_id=batch_id,
        primary_temp=temp_data.primary_temp,
        secondary_temp=temp_data.secondary_temp,
        oxygen_level=temp_data.oxygen_level,
        smoke_pressure=temp_data.smoke_pressure,
    )
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="فشل تسجيل درجات الحرارة")
    return {"message": "تم تسجيل درجات الحرارة بنجاح"}


@router.get("/batches/{batch_id}", summary="جلب تفاصيل دفعة الحرق وسجلات الحرارة")
def get_batch_details(
    batch_id: int,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    batch = data_manager.treatment.get_batch_by_id(batch_id)
    if not batch:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="دفعة الحرق غير موجودة")
    return batch
