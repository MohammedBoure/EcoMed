"""
schemas/invoice.py
------------------
نماذج Pydantic للفوترة، المدفوعات وكشوف الحسابات المالية.
"""

from typing import Optional, List, Any
from pydantic import BaseModel, Field


class InvoiceItemCreate(BaseModel):
    description: str = Field(..., example="معالجة وحرق نفايات طبية حادة")
    quantity_kg: float = Field(..., gt=0, example=25.0)
    unit_price_ht: float = Field(..., gt=0, example=150.0)
    bsd_id: Optional[int] = None
    waste_type_id: Optional[int] = None


class InvoiceCreateRequest(BaseModel):
    client_id: int
    due_date: str = Field(..., example="2026-09-30")
    items: List[InvoiceItemCreate] = Field(..., min_items=1)
    convention_id: Optional[int] = None
    billing_period_start: Optional[str] = None
    billing_period_end: Optional[str] = None
    tax_tva_rate: float = Field(default=19.0, example=19.0)
    notes: Optional[str] = None


class PaymentCreateRequest(BaseModel):
    client_id: int
    amount: float = Field(..., gt=0, example=15000.0)
    payment_method: str = Field(default="BANK_TRANSFER", example="BANK_TRANSFER")
    invoice_id: Optional[int] = None
    transaction_reference: Optional[str] = Field(None, example="VIR-BNA-889102")
    notes: Optional[str] = None


class InvoiceResponse(BaseModel):
    id: int
    invoice_number: str
    client_id: int
    convention_id: Optional[int] = None
    issue_date: Any
    due_date: Any
    subtotal_ht: float
    tax_tva_rate: float
    tax_tva_amount: float
    total_ttc: float
    paid_amount: float
    balance_due: float
    status: str
    notes: Optional[str] = None
    created_at: Optional[Any] = None


class PaymentResponse(BaseModel):
    id: int
    payment_number: str
    client_id: int
    invoice_id: Optional[int] = None
    payment_date: Any
    amount: float
    payment_method: str
    transaction_reference: Optional[str] = None
    created_at: Optional[Any] = None


class ClientStatementResponse(BaseModel):
    client: Any
    ledger: List[Any]
    invoices: List[Any]
    payments: List[Any]
    current_balance: float
