/**
 * frontend/src/pages/admin/InvoicesPage.jsx
 * -----------------------------------------
 * نظام الفوترة وسندات السداد وتتبع الذمم المالية للمنشآت الصحية.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { invoiceService } from '../../services/invoiceService';
import { clientService } from '../../services/clientService';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  CreditCard,
  Plus,
  Receipt,
  PlusCircle,
  Trash2,
  RefreshCw,
  Save,
  CheckCircle2
} from 'lucide-react';

export const InvoicesPage = () => {
  const { t } = useLanguage();
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [invoices, setInvoices] = useState([]);
  const [statement, setStatement] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Invoice Form
  const [invoiceForm, setInvoiceForm] = useState({
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tax_rate: 0.19,
    items: [
      { description: 'Traitement & Incinération DASRI (+1200°C)', weight_kg: 45, unit_price_per_kg: 120 },
    ],
  });

  // Payment Form
  const [paymentForm, setPaymentForm] = useState({
    amount_dzd: '',
    payment_method: 'BANK_TRANSFER',
    reference_number: '',
    notes: '',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadClientsList();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      loadClientFinances(selectedClientId);
    }
  }, [selectedClientId]);

  const loadClientsList = async () => {
    setLoading(true);
    try {
      const data = await clientService.getAllClients();
      setClients(data);
      if (data.length > 0) {
        setSelectedClientId(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadClientFinances = async (clientId) => {
    try {
      const [invData, statData] = await Promise.all([
        invoiceService.getClientInvoices(clientId),
        invoiceService.getClientStatement(clientId),
      ]);
      setInvoices(invData);
      setStatement(statData);
    } catch (err) {
      console.error('Failed to load client finances:', err);
    }
  };

  const handleAddItem = () => {
    setInvoiceForm({
      ...invoiceForm,
      items: [
        ...invoiceForm.items,
        { description: 'Transport et élimination DASRI', weight_kg: 10, unit_price_per_kg: 120 },
      ],
    });
  };

  const handleRemoveItem = (index) => {
    setInvoiceForm({
      ...invoiceForm,
      items: invoiceForm.items.filter((_, i) => i !== index),
    });
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...invoiceForm.items];
    updated[index][field] = value;
    setInvoiceForm({ ...invoiceForm, items: updated });
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await invoiceService.createInvoice({
        client_id: Number(selectedClientId),
        due_date: invoiceForm.due_date,
        tax_rate: Number(invoiceForm.tax_rate),
        items: invoiceForm.items.map((it) => ({
          description: it.description,
          weight_kg: Number(it.weight_kg),
          unit_price_per_kg: Number(it.unit_price_per_kg),
        })),
      });

      alert(t('createInvoiceSuccessAlert'));
      setIsInvoiceModalOpen(false);
      loadClientFinances(selectedClientId);
    } catch (err) {
      alert(err.response?.data?.detail || t('createInvoiceFailAlert'));
    } finally {
      setSaving(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await invoiceService.recordPayment({
        client_id: Number(selectedClientId),
        amount_dzd: Number(paymentForm.amount_dzd),
        payment_method: paymentForm.payment_method,
        reference_number: paymentForm.reference_number,
        notes: paymentForm.notes,
      });

      alert(t('recordPaymentSuccessAlert'));
      setIsPaymentModalOpen(false);
      setPaymentForm({ amount_dzd: '', payment_method: 'BANK_TRANSFER', reference_number: '', notes: '' });
      loadClientFinances(selectedClientId);
    } catch (err) {
      alert(err.response?.data?.detail || t('recordPaymentFailAlert'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <CreditCard className="title-icon" />
            <span>{t('invoicesTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('invoicesSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => loadClientFinances(selectedClientId)} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
          </button>
          <button onClick={() => setIsPaymentModalOpen(true)} className="btn btn-secondary" style={{ borderRadius: '0px' }}>
            <Receipt size={16} />
            <span>{t('btnRecordPayment')}</span>
          </button>
          <button onClick={() => setIsInvoiceModalOpen(true)} className="btn btn-primary" style={{ borderRadius: '0px' }}>
            <Plus size={16} />
            <span>{t('btnNewInvoice')}</span>
          </button>
        </div>
      </div>

      {/* Select Facility Header Selector */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '0px',
          padding: '1.25rem',
          marginBottom: '1.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <label style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>
          {t('invoicesSelectFacility')}
        </label>
        <select
          value={selectedClientId}
          onChange={(e) => setSelectedClientId(e.target.value)}
          className="form-select"
          style={{ maxWidth: '420px', borderRadius: '0px' }}
        >
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.facility_name} ({c.client_code}) - {c.city}
            </option>
          ))}
        </select>
      </div>

      {/* Invoices List Card */}
      <div className="card" style={{ marginBottom: '2rem', borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <Receipt size={18} color="#0f766e" />
            <span>{t('invoicesListTitle')}</span>
          </div>
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>
            {t('invoicesCurrentBalancePrefix')}<span style={{ color: '#e11d48', fontFamily: 'var(--font-latin)' }}>{Number(statement?.current_balance_dzd || 0).toLocaleString()} {t('currencyDZD')}</span>
          </span>
        </div>

        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thInvoiceNumber')}</th>
                <th>{t('thIssueDate')}</th>
                <th>{t('thDueDate')}</th>
                <th>{t('thTotalTTC')}</th>
                <th>{t('thPaidAmount')}</th>
                <th>{t('thBalanceDue')}</th>
                <th>{t('thInvoiceStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length > 0 ? (
                invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {inv.invoice_number}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{inv.issue_date}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{inv.due_date}</td>
                    <td style={{ fontWeight: 800, fontFamily: 'var(--font-latin)' }}>
                      {Number(inv.total_amount_dzd).toLocaleString()} {t('currencyDZD')}
                    </td>
                    <td style={{ color: '#059669', fontWeight: 600, fontFamily: 'var(--font-latin)' }}>
                      {Number(inv.paid_amount_dzd).toLocaleString()} {t('currencyDZD')}
                    </td>
                    <td style={{ color: '#e11d48', fontWeight: 700, fontFamily: 'var(--font-latin)' }}>
                      {(Number(inv.total_amount_dzd) - Number(inv.paid_amount_dzd)).toLocaleString()} {t('currencyDZD')}
                    </td>
                    <td>
                      <StatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('invoicesNoRecords')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial Statement & Payments Card */}
      {statement && (
        <div className="card" style={{ borderRadius: '0px' }}>
          <div className="card-header" style={{ borderRadius: '0px' }}>
            <div className="card-header-title">
              <CreditCard size={18} color="#0f766e" />
              <span>{t('invoicesStatementCard')}</span>
            </div>
            <strong style={{ color: '#0f766e' }}>
              {t('invoicesTotalDue')} {Number(statement.current_balance_dzd).toLocaleString()} {t('currencyDZD')}
            </strong>
          </div>

          <div className="card-body">
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
              {t('invoicesRecentPayments')}
            </h4>
            {statement.payments?.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {statement.payments.map((p) => (
                  <div key={p.id} style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <strong style={{ color: '#0f766e', fontFamily: 'var(--font-latin)' }}>{p.receipt_number || `REC-${p.id}`}</strong>
                      <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{p.payment_date}</span>
                    </div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      {Number(p.amount_dzd).toLocaleString()} {t('currencyDZD')}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                      {p.payment_method} | Réf: {p.reference_number || '---'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: 0 }}>
                {t('invoicesNoPayments')}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      <Modal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        title={t('createInvoiceModalTitle')}
        maxWidth="680px"
      >
        <form onSubmit={handleCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">{t('createInvoiceDueDate')}</label>
            <input
              type="date"
              required
              value={invoiceForm.due_date}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, due_date: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label className="form-label required" style={{ marginBottom: 0 }}>
                {t('createInvoiceItems')}
              </label>
              <button
                type="button"
                onClick={handleAddItem}
                className="btn btn-secondary btn-sm"
                style={{ borderRadius: '0px' }}
              >
                <PlusCircle size={13} />
                <span>{t('btnAddItem')}</span>
              </button>
            </div>

            {invoiceForm.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                <input
                  type="text"
                  required
                  placeholder={t('createInvoiceItemDesc')}
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                  className="form-input"
                  style={{ flex: 3, borderRadius: '0px' }}
                />
                <input
                  type="number"
                  required
                  placeholder={t('createInvoiceItemKg')}
                  value={item.weight_kg}
                  onChange={(e) => handleItemChange(idx, 'weight_kg', e.target.value)}
                  className="form-input"
                  style={{ flex: 1, borderRadius: '0px' }}
                />
                <input
                  type="number"
                  required
                  placeholder={t('createInvoiceItemPrice')}
                  value={item.unit_price_per_kg}
                  onChange={(e) => handleItemChange(idx, 'unit_price_per_kg', e.target.value)}
                  className="form-input"
                  style={{ flex: 1, borderRadius: '0px' }}
                />
                {invoiceForm.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="btn btn-secondary btn-sm"
                    style={{ color: '#dc2626', borderRadius: '0px' }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsInvoiceModalOpen(false)}
              className="btn btn-secondary"
              style={{ borderRadius: '0px' }}
            >
              {t('btnCancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ borderRadius: '0px' }}
            >
              <Save size={16} />
              <span>{saving ? t('profileSaving') : t('createInvoiceSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={t('recordPaymentModalTitle')}
        maxWidth="540px"
      >
        <form onSubmit={handleRecordPayment} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">{t('recordPaymentAmount')}</label>
            <input
              type="number"
              required
              placeholder="Ex: 50000"
              value={paymentForm.amount_dzd}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount_dzd: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label required">{t('recordPaymentMethod')}</label>
            <select
              value={paymentForm.payment_method}
              onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
              className="form-select"
              style={{ borderRadius: '0px' }}
            >
              <option value="BANK_TRANSFER">{t('payBankTransfer')}</option>
              <option value="CHECK">{t('payCheck')}</option>
              <option value="POSTAL_RIP">{t('payPostalRip')}</option>
              <option value="CASH">{t('payCash')}</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('recordPaymentRef')}</label>
            <input
              type="text"
              placeholder="VIR-BNA-00918 / CHQ-1049182"
              value={paymentForm.reference_number}
              onChange={(e) => setPaymentForm({ ...paymentForm, reference_number: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(false)}
              className="btn btn-secondary"
              style={{ borderRadius: '0px' }}
            >
              {t('btnCancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ borderRadius: '0px' }}
            >
              <CheckCircle2 size={16} />
              <span>{saving ? t('profileSaving') : t('recordPaymentSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InvoicesPage;
