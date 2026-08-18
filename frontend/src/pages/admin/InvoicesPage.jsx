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
import {
  CreditCard,
  Receipt,
  Plus,
  RefreshCw,
  FileText,
  Building2,
  Calendar,
  Save,
  CheckCircle2,
  ArrowDownRight
} from 'lucide-react';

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
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <CreditCard className="title-icon" />
            <span>إدارة الفوترة والمدفوعات وكشوف الحسابات</span>
          </h1>
          <p className="page-subtitle">
            إصدار الفواتير الدورية بالوزن الفعلي وتتبع المدفوعات والديون المستحقة
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => setIsInvoiceModalOpen(true)} className="btn btn-primary">
            <Plus size={16} />
            <span>إنشاء فاتورة جديدة</span>
          </button>
          <button onClick={() => setIsPaymentModalOpen(true)} className="btn btn-accent">
            <Receipt size={16} />
            <span>تسجيل دفعة سداد</span>
          </button>
        </div>
      </div>

      {/* Select Client Selector Card */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-body" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0f766e', fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
              <Building2 size={18} />
              <span>المنشأة الصحية:</span>
            </div>
            <select
              value={selectedClientId}
              onChange={(e) => handleClientChange(e.target.value)}
              className="form-select"
              style={{ fontWeight: 600 }}
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.facility_name} ({c.client_code}) - الرصيد الحالي: {Number(c.account_balance).toLocaleString()} دج
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Financial Statement Summary Grid */}
      {statement && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
          {/* Invoices List Card */}
          <div className="card">
            <div className="card-header">
              <div className="card-header-title">
                <FileText size={18} color="#0f766e" />
                <span>فواتير المنشأة المسجلة</span>
              </div>
            </div>

            <div style={{ padding: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>رقم الفاتورة</th>
                    <th>تاريخ الإصدار</th>
                    <th>الإجمالي (TTC)</th>
                    <th>المسدد</th>
                    <th>المتبقي</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {statement.invoices?.length > 0 ? (
                    statement.invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                          {inv.invoice_number}
                        </td>
                        <td style={{ fontFamily: 'var(--font-latin)' }}>{inv.issue_date}</td>
                        <td style={{ fontWeight: 700, fontFamily: 'var(--font-latin)' }}>
                          {Number(inv.total_ttc).toLocaleString()} دج
                        </td>
                        <td style={{ color: '#059669', fontWeight: 600, fontFamily: 'var(--font-latin)' }}>
                          {Number(inv.paid_amount).toLocaleString()} دج
                        </td>
                        <td style={{ color: Number(inv.balance_due) > 0 ? '#e11d48' : '#64748b', fontWeight: 700, fontFamily: 'var(--font-latin)' }}>
                          {Number(inv.balance_due).toLocaleString()} دج
                        </td>
                        <td>
                          <StatusBadge status={inv.status} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                        لا توجد فواتير مسجلة لهذه المنشأة
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Account Balance & Recent Payments Card */}
          <div className="card">
            <div className="card-header">
              <div className="card-header-title">
                <Receipt size={18} color="#0f766e" />
                <span>كشف الرصيد وسندات السداد</span>
              </div>
            </div>

            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                style={{
                  background: Number(statement.current_balance || 0) > 0 ? '#fff1f2' : '#f0fdf4',
                  padding: '1rem 1.25rem',
                  borderRadius: '8px',
                  border: `1px solid ${Number(statement.current_balance || 0) > 0 ? '#fecdd3' : '#bbf7d0'}`,
                }}
              >
                <span style={{ color: '#64748b', fontSize: '0.82rem' }}>إجمالي الرصيد المستحق الحالي:</span>
                <div
                  style={{
                    fontSize: '1.6rem',
                    fontWeight: 800,
                    marginTop: '4px',
                    fontFamily: 'var(--font-latin)',
                    color: Number(statement.current_balance || 0) > 0 ? '#e11d48' : '#059669',
                  }}
                >
                  {Number(statement.current_balance || 0).toLocaleString()} <span style={{ fontSize: '0.9rem' }}>دج</span>
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem', color: '#0f172a' }}>أحدث عمليات السداد الموثقة:</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {statement.payments?.length > 0 ? (
                    statement.payments.map((pay) => (
                      <div
                        key={pay.id}
                        style={{
                          padding: '0.75rem',
                          background: '#f8fafc',
                          borderRadius: '6px',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{pay.payment_number}</span>
                          <span style={{ color: '#059669', fontWeight: 800, fontFamily: 'var(--font-latin)' }}>
                            +{Number(pay.amount).toLocaleString()} دج
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.78rem', marginTop: '3px' }}>
                          <span>{pay.payment_method}</span>
                          <span style={{ fontFamily: 'var(--font-latin)' }}>{pay.payment_date}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <small style={{ color: '#94a3b8' }}>لا توجد سندات سداد مسجلة مؤخراً</small>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      <Modal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        title="إنشاء فاتورة خدمات معالجة جديدة"
        maxWidth="680px"
      >
        <form onSubmit={handleCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">تاريخ الاستحقاق</label>
            <input
              type="date"
              required
              value={invoiceForm.due_date}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, due_date: e.target.value })}
              className="form-input"
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>بنود الفاتورة:</strong>
              <button
                type="button"
                onClick={handleAddItem}
                className="btn btn-secondary btn-sm"
              >
                <Plus size={13} />
                <span>إضافة بند</span>
              </button>
            </div>

            {invoiceForm.items.map((item, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="text"
                  placeholder="الوصف"
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                  className="form-input"
                />
                <input
                  type="number"
                  placeholder="الوزن KG"
                  value={item.quantity_kg}
                  onChange={(e) => handleItemChange(idx, 'quantity_kg', e.target.value)}
                  className="form-input"
                />
                <input
                  type="number"
                  placeholder="السعر دج"
                  value={item.unit_price_ht}
                  onChange={(e) => handleItemChange(idx, 'unit_price_ht', e.target.value)}
                  className="form-input"
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsInvoiceModalOpen(false)}
              className="btn btn-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              <Save size={16} />
              <span>إصدار الفاتورة وتحديث الرصيد</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title="تسجيل دفعة سداد مالية"
        maxWidth="500px"
      >
        <form onSubmit={handleRecordPayment} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">المبلغ المسدد (دج)</label>
            <input
              type="number"
              required
              min="1"
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">طريقة السداد</label>
            <select
              value={paymentForm.payment_method}
              onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
              className="form-select"
            >
              <option value="BANK_TRANSFER">تحويل بنكي (Virement BNA / CPA / BDL)</option>
              <option value="CHECK">شيك بنكي (Chèque)</option>
              <option value="POSTAL_RIP">حوالة بريدية (Algérie Poste RIP)</option>
              <option value="CASH">نقداً مع وصل استلام (Espèces)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">رقم المرجع / الشيك / الحوالة</label>
            <input
              type="text"
              placeholder="VIR-2026-0045"
              value={paymentForm.transaction_reference}
              onChange={(e) => setPaymentForm({ ...paymentForm, transaction_reference: e.target.value })}
              className="form-input"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(false)}
              className="btn btn-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn btn-accent"
            >
              <CheckCircle2 size={16} />
              <span>توثيق السداد</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InvoicesPage;
