/**
 * frontend/src/pages/client/ClientStatementPage.jsx
 * -------------------------------------------------
 * كشف الحساب المالي الشامل للعميل (سجل الفواتير وسندات السداد ورصيد الديون).
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { invoiceService } from '../../services/invoiceService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Receipt,
  CreditCard,
  Printer,
  RefreshCw
} from 'lucide-react';

export const ClientStatementPage = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [statement, setStatement] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatement();
  }, []);

  const loadStatement = async () => {
    setLoading(true);
    try {
      const clientId = user?.client_id || 1;
      const data = await invoiceService.getClientStatement(clientId);
      setStatement(data);
    } catch (err) {
      console.error('Failed to load statement:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '0.75rem', color: '#64748b' }}>
        <RefreshCw size={20} className="spin" />
        <span>{t('statementLoading')}</span>
      </div>
    );
  }

  const invoices = statement?.invoices || [];
  const payments = statement?.payments || [];
  const currentBalance = statement?.current_balance_dzd || 0;

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Receipt className="title-icon" />
            <span>{t('statementTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('statementSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => window.print()} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <Printer size={14} />
            <span>{t('btnPrintStatement')}</span>
          </button>
        </div>
      </div>

      {/* Financial Summary KPIs */}
      <div className="kpi-grid" style={{ marginBottom: '2rem' }}>
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('statementBalanceCard')}</span>
            <div className="kpi-icon-badge rose" style={{ borderRadius: '0px' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: currentBalance > 0 ? '#e11d48' : '#059669' }}>
            {Number(currentBalance).toLocaleString()}
            <span className="kpi-unit">{t('currencyDZD')}</span>
          </div>
        </div>

        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('statementInvoicesCard')}</span>
            <div className="kpi-icon-badge sky" style={{ borderRadius: '0px' }}>
              <Receipt size={20} />
            </div>
          </div>
          <div className="kpi-value">
            {invoices.length}
            <span className="kpi-unit">{t('statementInvoicesUnit')}</span>
          </div>
        </div>

        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('statementPaymentsCard')}</span>
            <div className="kpi-icon-badge emerald" style={{ borderRadius: '0px' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div className="kpi-value">
            {payments.length}
            <span className="kpi-unit">{t('statementPaymentsUnit')}</span>
          </div>
        </div>
      </div>

      {/* Invoices List Card */}
      <div className="card" style={{ marginBottom: '2rem', borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <Receipt size={18} color="#0f766e" />
            <span>{t('statementInvoicesList')}</span>
          </div>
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
                    {t('statementNoInvoices')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payments History Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <CreditCard size={18} color="#0f766e" />
            <span>{t('statementPaymentsList')}</span>
          </div>
        </div>

        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thReceiptNumber')}</th>
                <th>{t('thPaymentDate')}</th>
                <th>{t('thPaymentMethod')}</th>
                <th>{t('thReferenceNum')}</th>
                <th>{t('thPaymentAmount')}</th>
              </tr>
            </thead>
            <tbody>
              {payments.length > 0 ? (
                payments.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {p.receipt_number || `REC-2026-${p.id}`}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{p.payment_date}</td>
                    <td>{p.payment_method}</td>
                    <td style={{ fontFamily: 'var(--font-latin)', color: '#64748b' }}>{p.reference_number || '---'}</td>
                    <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      {Number(p.amount_dzd).toLocaleString()} {t('currencyDZD')}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('statementNoPayments')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClientStatementPage;
