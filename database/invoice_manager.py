"""
database/invoice_manager.py
---------------------------
إدارة الفوترة، بنود الفواتير (حسب الوزن أو الاشتراك الثابت)، المدفوعات وكشوف الحسابات المالية.
"""

import logging
from typing import List, Dict, Optional, Any
from datetime import datetime, date

logger = logging.getLogger("ECOMED_DB")


class InvoiceManager:
    """
    مسؤول عن الحسابات المالية، توليد الفواتير الدورية، تتبع المدفوعات، وإدارة سجل الأستاذ (ClientLedger).
    """

    def __init__(self, db_instance):
        self.db = db_instance

    def generate_invoice_number(self) -> str:
        """توليد رقم فاتورة تسلسلي مميز (مثال: INV-2026-0034)."""
        current_year = datetime.now().year
        prefix = f"INV-{current_year}-"
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT invoice_number FROM Invoices WHERE invoice_number LIKE %s ORDER BY id DESC LIMIT 1",
                    (f"{prefix}%",),
                )
                row = cursor.fetchone()
                if row:
                    last_num = int(row[0].split("-")[-1])
                    next_num = last_num + 1
                else:
                    next_num = 1
                return f"{prefix}{next_num:04d}"
        except Exception as e:
            logger.error(f"Error generating invoice number: {e}")
            import random
            return f"{prefix}{random.randint(1000, 9999)}"

    def generate_payment_number(self) -> str:
        """توليد رقم إيصال تسديد تسلسلي مميز (مثال: PAY-2026-0089)."""
        current_year = datetime.now().year
        prefix = f"PAY-{current_year}-"
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT payment_number FROM Payments WHERE payment_number LIKE %s ORDER BY id DESC LIMIT 1",
                    (f"{prefix}%",),
                )
                row = cursor.fetchone()
                if row:
                    last_num = int(row[0].split("-")[-1])
                    next_num = last_num + 1
                else:
                    next_num = 1
                return f"{prefix}{next_num:04d}"
        except Exception as e:
            logger.error(f"Error generating payment number: {e}")
            import random
            return f"{prefix}{random.randint(1000, 9999)}"

    def create_invoice(
        self,
        client_id: int,
        due_date: str,
        items: List[Dict[str, Any]],
        convention_id: Optional[int] = None,
        billing_period_start: Optional[str] = None,
        billing_period_end: Optional[str] = None,
        tax_tva_rate: float = 19.0,
        notes: Optional[str] = None,
        created_by_user_id: Optional[int] = None,
    ) -> Optional[int]:
        """
        إنشاء فاتورة جديدة مع بنودها وتحديث رصيد العميل وسجل الأستاذ تلقائياً.
        """
        try:
            invoice_number = self.generate_invoice_number()
            subtotal_ht = sum(float(item["quantity_kg"]) * float(item["unit_price_ht"]) for item in items)
            tax_tva_amount = round(subtotal_ht * (tax_tva_rate / 100.0), 2)
            total_ttc = round(subtotal_ht + tax_tva_amount, 2)
            balance_due = total_ttc

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()

                # 1. إدراج رأس الفاتورة
                query_inv = """
                    INSERT INTO Invoices (
                        invoice_number, client_id, convention_id, issue_date, due_date,
                        billing_period_start, billing_period_end, subtotal_ht, tax_tva_rate,
                        tax_tva_amount, total_ttc, paid_amount, balance_due, status, notes,
                        created_by_user_id
                    ) VALUES (%s, %s, %s, CURRENT_DATE(), %s, %s, %s, %s, %s, %s, %s, 0.00, %s, 'SENT', %s, %s)
                """
                cursor.execute(
                    query_inv,
                    (
                        invoice_number,
                        client_id,
                        convention_id,
                        due_date,
                        billing_period_start,
                        billing_period_end,
                        subtotal_ht,
                        tax_tva_rate,
                        tax_tva_amount,
                        total_ttc,
                        balance_due,
                        notes,
                        created_by_user_id,
                    ),
                )
                invoice_id = cursor.lastrowid

                # 2. إدراج بنود الفاتورة
                for item in items:
                    qty = float(item["quantity_kg"])
                    price = float(item["unit_price_ht"])
                    item_total = round(qty * price, 2)
                    cursor.execute(
                        """
                        INSERT INTO InvoiceItems (
                            invoice_id, bsd_id, waste_type_id, description, quantity_kg, unit_price_ht, total_ht
                        ) VALUES (%s, %s, %s, %s, %s, %s, %s)
                        """,
                        (
                            invoice_id,
                            item.get("bsd_id"),
                            item.get("waste_type_id"),
                            item.get("description", "معالجة وحرق نفايات طبية"),
                            qty,
                            price,
                            item_total,
                        ),
                    )

                # 3. تحديث رصيد العميل الإجمالي
                cursor.execute(
                    "UPDATE Clients SET account_balance = account_balance + %s WHERE id = %s",
                    (total_ttc, client_id),
                )

                # 4. تسجيل العملية في سجل الأستاذ
                cursor.execute("SELECT account_balance FROM Clients WHERE id = %s", (client_id,))
                new_balance = cursor.fetchone()[0]

                cursor.execute(
                    """
                    INSERT INTO ClientLedger (
                        client_id, transaction_type, reference_id, reference_number,
                        debit, credit, running_balance, transaction_date, description
                    ) VALUES (%s, 'INVOICE', %s, %s, %s, 0.00, %s, CURRENT_DATE(), %s)
                    """,
                    (
                        client_id,
                        invoice_id,
                        invoice_number,
                        total_ttc,
                        new_balance,
                        f"فاتورة خدمات معالجة نفايات رقم {invoice_number}",
                    ),
                )

                logger.info(f"Invoice '{invoice_number}' created for client {client_id} (Total: {total_ttc} DZD)")
                return invoice_id
        except Exception as e:
            logger.error(f"Error creating invoice: {e}")
            return None

    def record_payment(
        self,
        client_id: int,
        amount: float,
        payment_method: str = "BANK_TRANSFER",
        invoice_id: Optional[int] = None,
        transaction_reference: Optional[str] = None,
        notes: Optional[str] = None,
        recorded_by_user_id: Optional[int] = None,
    ) -> Optional[int]:
        """
        تسجيل عملية سداد من العميل وتحديث رصيد الفاتورة وسجل الأستاذ.
        """
        try:
            payment_number = self.generate_payment_number()

            with self.db.get_db_connection() as conn:
                cursor = conn.cursor()

                # 1. إدراج سجل الدفعة
                cursor.execute(
                    """
                    INSERT INTO Payments (
                        payment_number, client_id, invoice_id, payment_date, amount,
                        payment_method, transaction_reference, notes, recorded_by_user_id
                    ) VALUES (%s, %s, %s, CURRENT_DATE(), %s, %s, %s, %s, %s)
                    """,
                    (
                        payment_number,
                        client_id,
                        invoice_id,
                        amount,
                        payment_method,
                        transaction_reference,
                        notes,
                        recorded_by_user_id,
                    ),
                )
                payment_id = cursor.lastrowid

                # 2. تحديث الفاتورة إن تم تحديدها
                if invoice_id:
                    cursor.execute("SELECT total_ttc, paid_amount FROM Invoices WHERE id = %s", (invoice_id,))
                    inv = cursor.fetchone()
                    if inv:
                        total_ttc, paid_amount = inv
                        new_paid = float(paid_amount) + float(amount)
                        new_balance_due = max(0.0, float(total_ttc) - new_paid)
                        new_status = "PAID" if new_balance_due <= 0.0 else "PARTIALLY_PAID"

                        cursor.execute(
                            "UPDATE Invoices SET paid_amount = %s, balance_due = %s, status = %s WHERE id = %s",
                            (new_paid, new_balance_due, new_status, invoice_id),
                        )

                # 3. تخفيض رصيد العميل المستحق
                cursor.execute(
                    "UPDATE Clients SET account_balance = account_balance - %s WHERE id = %s",
                    (amount, client_id),
                )

                # 4. إضافة حركة في سجل الأستاذ
                cursor.execute("SELECT account_balance FROM Clients WHERE id = %s", (client_id,))
                new_balance = cursor.fetchone()[0]

                cursor.execute(
                    """
                    INSERT INTO ClientLedger (
                        client_id, transaction_type, reference_id, reference_number,
                        debit, credit, running_balance, transaction_date, description
                    ) VALUES (%s, 'PAYMENT', %s, %s, 0.00, %s, %s, CURRENT_DATE(), %s)
                    """,
                    (
                        client_id,
                        payment_id,
                        payment_number,
                        amount,
                        new_balance,
                        f"وصل تسديد رقم {payment_number} ({payment_method})",
                    ),
                )

                logger.info(f"Payment '{payment_number}' of {amount} DZD recorded for client {client_id}")
                return payment_id
        except Exception as e:
            logger.error(f"Error recording payment: {e}")
            return None

    def get_client_statement(self, client_id: int) -> Dict[str, Any]:
        """
        توليد كشف حساب مالي تفصيلي (Statement) للعيادة/المخبر يوضح الحركات والرصيد الحالي.
        """
        try:
            with self.db.get_db_connection() as conn:
                cursor = conn.cursor(dictionary=True)

                # بيانات العميل والرصيد
                cursor.execute("SELECT * FROM Clients WHERE id = %s", (client_id,))
                client = cursor.fetchone()
                if not client:
                    return {}

                # حركات سجل الأستاذ
                cursor.execute(
                    "SELECT * FROM ClientLedger WHERE client_id = %s ORDER BY transaction_date ASC, id ASC",
                    (client_id,),
                )
                ledger_entries = cursor.fetchall()

                # الفواتير
                cursor.execute(
                    "SELECT * FROM Invoices WHERE client_id = %s ORDER BY issue_date DESC",
                    (client_id,),
                )
                invoices = cursor.fetchall()

                # الدفعات
                cursor.execute(
                    "SELECT * FROM Payments WHERE client_id = %s ORDER BY payment_date DESC",
                    (client_id,),
                )
                payments = cursor.fetchall()

                return {
                    "client": client,
                    "ledger": ledger_entries,
                    "invoices": invoices,
                    "payments": payments,
                    "current_balance": client["account_balance"],
                }
        except Exception as e:
            logger.error(f"Error generating client statement for {client_id}: {e}")
            return {}
