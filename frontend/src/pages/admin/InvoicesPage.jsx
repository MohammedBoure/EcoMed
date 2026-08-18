/**
 * frontend/src/pages/admin/InvoicesPage.jsx
 * -----------------------------------------
 * إدارة الفوترة وحساب التكاليف بالوزن أو الاشتراك، تسجيل المدفوعات وكشوف الحسابات.
 */

import React, { useEffect, useState } from 'react';
import { invoiceService } from '../../services/invoiceService';
import { clientService } from '../../services/clientService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export const InvoicesPage = () => {
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [statement, setStatement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Invoice Form State
  const [invoiceForm, setInvoiceForm] = useState({
    client_id: '',
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tax_tva_rate: 19,
    notes: 'فاتورة خدمات حرق ومعالجة نفايات طبية معتمدة.',
    items: [
      { description: 'معالجة وحرق نفايات طبية حادة ومعدية DASRI', quantity_kg: 45, unit_price_ht: 150 },
    ],
  });

  // Payment Form State
  const [paymentForm, setPaymentForm] = useState({
    client_id: '',
    amount: 10000,
    payment_method: 'BANK_TRANSFER',
    transaction_reference: '',
    notes: 'تسديد جزئي / كلي للرصيد المستحق',
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const data = await clientService.getClients();
      setClients(data);
      if (data.length > 0) {
        setSelectedClientId(data[0].id);
        loadStatement(data[0].id);
        setInvoiceForm((prev) => ({ ...prev, client_id: data[0].id }));
        setPaymentForm((prev) => ({ ...prev, client_id: data[0].id }));
      }
    } catch (err) {
      console.error('Error loading clients:', err);
    }
  };

  const loadStatement = async (clientId) => {
    if (!clientId) return;
    setLoading(true);
    try {
      const data = await invoiceService.getClientStatement(clientId);
      setStatement(data);
    } catch (err) {
      console.error('Error loading statement:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClientChange = (clientId) => {
    setSelectedClientId(clientId);
    setInvoiceForm((prev) => ({ ...prev, client_id: clientId }));
    setPaymentForm((prev) => ({ ...prev, client_id: clientId }));
    loadStatement(clientId);
  };

  const handleAddItem = () => {
    setInvoiceForm({
      ...invoiceForm,
      items: [...invoiceForm.items, { description: 'بند إضافي', quantity_kg: 10, unit_price_ht: 150 }],
    });
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...invoiceForm.items];
    updated[index][field] = value;
    setInvoiceForm({ ...invoiceForm, items: updated });
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      await invoiceService.createInvoice({
        ...invoiceForm,
        client_id: Number(invoiceForm.client_id),
        tax_tva_rate: Number(invoiceForm.tax_tva_rate),
        items: invoiceForm.items.map((it) => ({
          ...it,
          quantity_kg: Number(it.quantity_kg),
          unit_price_ht: Number(it.unit_price_ht),
        })),
      });
      setIsInvoiceModalOpen(false);
      loadStatement(selectedClientId);
      alert('تم إنشاء الفاتورة وتحديث رصيد العميل بنجاح!');
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل إنشاء الفاتورة');
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      await invoiceService.recordPayment({
        ...paymentForm,
        client_id: Number(paymentForm.client_id),
        amount: Number(paymentForm.amount),
      });
      setIsPaymentModalOpen(false);
      loadStatement(selectedClientId);
      alert('تم تسجيل عملية التسديد وتخفيض رصيد العميل بنجاح!');
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل تسجيل الدفعة');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>💰 إدارة الفوترة والمدفوعات وكشوف الحسابات</h2>
          <small style={{ color: '#64748b' }}>إصدار الفواتير الدورية بالوزن الفعلي وتتبع المدفوعات وسجل الأستاذ</small>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setIsInvoiceModalOpen(true)}
            style={{ background: '#0f5132', color: '#ffffff', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            ➕ إنشاء فاتورة جديدة
          </button>
          <button
            onClick={() => setIsPaymentModalOpen(true)}
            style={{ background: '#0284c7', color: '#ffffff', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            💵 تسجيل دفعة سداد
          </button>
        </div>
      </div>

      {/* Select Client Selector */}
      <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <strong>اختر المنشأة الصحية لعرض كشف حسابها المالي:</strong>
        <select
          value={selectedClientId}
          onChange={(e) => handleClientChange(e.target.value)}
          style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 'bold' }}
        >
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.facility_name} ({c.client_code}) - الرصيد الحالي: {Number(c.account_balance).toLocaleString()} دج
            </option>
          ))}
        </select>
      </div>

      {/* Financial Statement Summary */}
      {statement && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
          {/* Invoices List */}
          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>📄 فواتير المنشأة</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b' }}>
                  <th style={{ padding: '8px' }}>رقم الفاتورة</th>
                  <th style={{ padding: '8px' }}>تاريخ الإصدار</th>
                  <th style={{ padding: '8px' }}>المبلغ الإجمالي (TTC)</th>
                  <th style={{ padding: '8px' }}>المسدد</th>
                  <th style={{ padding: '8px' }}>المتبقي</th>
                  <th style={{ padding: '8px' }}>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {statement.invoices?.length > 0 ? (
                  statement.invoices.map((inv) => (
                    <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 'bold' }}>{inv.invoice_number}</td>
                      <td style={{ padding: '10px 8px' }}>{inv.issue_date}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 'bold' }}>{Number(inv.total_ttc).toLocaleString()} دج</td>
                      <td style={{ padding: '10px 8px', color: '#047857' }}>{Number(inv.paid_amount).toLocaleString()} دج</td>
                      <td style={{ padding: '10px 8px', color: '#dc2626', fontWeight: 'bold' }}>{Number(inv.balance_due).toLocaleString()} دج</td>
                      <td style={{ padding: '10px 8px' }}>
                        <StatusBadge status={inv.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8' }}>
                      لا توجد فواتير مسجلة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Account Balance & Payments */}
          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>💳 الرصيد وسندات التسديد</h3>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', borderRight: '4px solid #dc2626', marginBottom: '1rem' }}>
              <span style={{ color: '#64748b', fontSize: '0.85rem' }}>إجمالي الرصيد المستحق الحالي:</span>
              <h2 style={{ margin: '4px 0 0 0', color: '#dc2626' }}>
                {Number(statement.current_balance || 0).toLocaleString()} دج
              </h2>
            </div>

            <h4 style={{ margin: '1rem 0 6px 0', color: '#334155' }}>أحدث عمليات السداد:</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {statement.payments?.map((pay) => (
                <div key={pay.id} style={{ padding: '8px', background: '#ecfdf5', borderRadius: '6px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: '#065f46' }}>
                    <span>{pay.payment_number} ({pay.payment_method})</span>
                    <span>+{Number(pay.amount).toLocaleString()} دج</span>
                  </div>
                  <small style={{ color: '#64748b' }}>بتاريخ: {pay.payment_date}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title="إنشاء فاتورة خدمات جديدة" maxWidth="680px">
        <form onSubmit={handleCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>تاريخ الاستحقاق *</label>
            <input
              type="date"
              required
              value={invoiceForm.due_date}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, due_date: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <strong>بنود الفاتورة:</strong>
              <button type="button" onClick={handleAddItem} style={{ fontSize: '0.85rem', padding: '4px 8px', cursor: 'pointer' }}>
                ➕ إضافة بند
              </button>
            </div>

            {invoiceForm.items.map((item, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="text"
                  placeholder="الوصف"
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                  style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="number"
                  placeholder="الوزن KG"
                  value={item.quantity_kg}
                  onChange={(e) => handleItemChange(idx, 'quantity_kg', e.target.value)}
                  style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="number"
                  placeholder="السعر دج"
                  value={item.unit_price_ht}
                  onChange={(e) => handleItemChange(idx, 'unit_price_ht', e.target.value)}
                  style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsInvoiceModalOpen(false)}
              style={{ padding: '8px 16px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              style={{ padding: '8px 20px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              حفظ وإصدار الفاتورة 📄
            </button>
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title="تسجيل دفعة سداد للعميل">
        <form onSubmit={handleRecordPayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>المبلغ المسدد (دج) *</label>
            <input
              type="number"
              required
              min="1"
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>طريقة السداد *</label>
            <select
              value={paymentForm.payment_method}
              onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              <option value="BANK_TRANSFER">تحويل بنكي (Virement BNA / CPA / BDL)</option>
              <option value="CHECK">شيك بنكي (Chèque)</option>
              <option value="POSTAL_RIP">حوالة بريدية (Algérie Poste RIP)</option>
              <option value="CASH">نقداً مع وصل استلام (Espèces)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>رقم المرجع / الشيك / الحوالة</label>
            <input
              type="text"
              placeholder="VIR-2026-0045"
              value={paymentForm.transaction_reference}
              onChange={(e) => setPaymentForm({ ...paymentForm, transaction_reference: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(false)}
              style={{ padding: '8px 16px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              style={{ padding: '8px 20px', background: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              تسجيل السداد 💵
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InvoicesPage;
