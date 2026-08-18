"""
api/v1/invoices.py
------------------
مسارات الفوترة المالية، تسجيل المدفوعات وكشوف الحسابات للعملاء.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from core.security import get_current_user, require_roles
from database import data_manager
from schemas.invoice import (
    InvoiceCreateRequest,
    PaymentCreateRequest,
    InvoiceResponse,
    PaymentResponse,
    ClientStatementResponse,
)

router = APIRouter(prefix="/invoices", tags=["الفوترة والمالية (Invoices & Payments)"])


@router.post("", summary="إنشاء فاتورة خدمات معالجة جديدة")
def create_invoice_route(
    invoice_data: InvoiceCreateRequest,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    items_list = [item.dict() for item in invoice_data.items]
    invoice_id = data_manager.invoices.create_invoice(
        client_id=invoice_data.client_id,
        due_date=invoice_data.due_date,
        items=items_list,
        convention_id=invoice_data.convention_id,
        billing_period_start=invoice_data.billing_period_start,
        billing_period_end=invoice_data.billing_period_end,
        tax_tva_rate=invoice_data.tax_tva_rate,
        notes=invoice_data.notes,
        created_by_user_id=current_user["id"],
    )
    if not invoice_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل إنشاء الفاتورة")

    data_manager.system_logs.log_event(
        action="INVOICE_CREATED",
        resource_type="Invoice",
        resource_id=invoice_id,
        user_id=current_user["id"],
        details={"client_id": invoice_data.client_id, "items_count": len(items_list)},
    )
    return {"message": "تم إنشاء الفاتورة وتحديث رصيد العميل بنجاح", "invoice_id": invoice_id}


@router.post("/payment", summary="تسجيل عملية سداد / دفعة مالية")
def record_payment_route(
    payment_data: PaymentCreateRequest,
    current_user: dict = Depends(require_roles(["Admin", "PlantManager"])),
):
    payment_id = data_manager.invoices.record_payment(
        client_id=payment_data.client_id,
        amount=payment_data.amount,
        payment_method=payment_data.payment_method,
        invoice_id=payment_data.invoice_id,
        transaction_reference=payment_data.transaction_reference,
        notes=payment_data.notes,
        recorded_by_user_id=current_user["id"],
    )
    if not payment_id:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="فشل تسجيل الدفعة المالية")

    data_manager.system_logs.log_event(
        action="PAYMENT_RECORDED",
        resource_type="Payment",
        resource_id=payment_id,
        user_id=current_user["id"],
        details={"client_id": payment_data.client_id, "amount": payment_data.amount},
    )
    return {"message": "تم تسجيل الدفعة وتخفيض رصيد العميل بنجاح", "payment_id": payment_id}


@router.get("/statement/{client_id}", summary="كشف حساب مالي تفصيلي للعميل (Invoices & Balance)")
def get_client_statement_route(
    client_id: int,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] == "ClientUser" and current_user.get("client_id") != client_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="غير مصرح بالوصول لكشف الحساب هذا")

    statement = data_manager.invoices.get_client_statement(client_id)
    if not statement:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="العميل غير موجود")

    return statement
