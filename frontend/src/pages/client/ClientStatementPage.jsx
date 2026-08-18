/**
 * frontend/src/pages/client/ClientStatementPage.jsx
 * -------------------------------------------------
 * كشف الحساب المالي التفصيلي للمنشأة الصحية، تتبع الفواتير والمدفوعات والرصيد المتبقي.
 */

import React, { useEffect, useState } from 'react';
import { invoiceService } from '../../services/invoiceService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import {
  CreditCard,
  Printer,
  Receipt,
  CheckCircle2,
  RefreshCw,
  FileText,
  Building2
} from 'lucide-react';

export const ClientStatementPage = () => {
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
      console.error('Failed to load client statement:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '0.75rem', color: '#64748b' }}>
        <RefreshCw size={20} className="spin" />
        <span>جاري تحميل كشف الحساب المالي...</span>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <CreditCard className="title-icon" />
            <span>كشف الحساب المالي والفوترة</span>
          </h1>
          <p className="page-subtitle">
            متابعة الفواتير الصادرة، عمليات السداد المسجلة، والرصيد المالي المستحق
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => window.print()} className="btn btn-secondary">
            <Printer size={16} />
            <span>طباعة كشف الحساب</span>
          </button>
        </div>
      </div>

      {/* Balance Summary Header Cards */}
      <div className="kpi-grid" style={{ marginBottom: '2rem' }}>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">الرصيد المالي المستحق الحالي</span>
            <div className="kpi-icon-badge rose">
              <CreditCard size={20} />
            </div>
          </div>
          <div
            className="kpi-value"
            style={{ color: Number(statement?.current_balance || 0) > 0 ? '#e11d48' : '#059669' }}
          >
            {Number(statement?.current_balance || 0).toLocaleString()}
            <span className="kpi-unit">دج</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">إجمالي الفواتير الصادرة</span>
            <div className="kpi-icon-badge emerald">
              <FileText size={20} />
            </div>
          </div>
          <div className="kpi-value">
            {statement?.invoices?.length || 0}
            <span className="kpi-unit">فاتورة</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">عمليات السداد المعتمدة</span>
            <div className="kpi-icon-badge sky">
              <Receipt size={20} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: '#0284c7' }}>
            {statement?.payments?.length || 0}
            <span className="kpi-unit">سند قبض</span>
          </div>
        </div>
      </div>

      {/* Invoices List Card */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <div className="card-header-title">
            <FileText size={18} color="#0f766e" />
            <span>الفواتير الدورية الصادرة</span>
          </div>
        </div>

        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم الفاتورة</th>
                <th>تاريخ الإصدار</th>
                <th>تاريخ الاستحقاق</th>
                <th>المبلغ الإجمالي (TTC)</th>
                <th>المبلغ المسدد</th>
                <th>المتبقي</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {statement?.invoices?.length > 0 ? (
                statement.invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {inv.invoice_number}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{inv.issue_date}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{inv.due_date}</td>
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
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا توجد فواتير مسجلة
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payments History Card */}
      <div className="card">
        <div className="card-header">
          <div className="card-header-title">
            <Receipt size={18} color="#0f766e" />
            <span>سجل المدفوعات والتحويلات البنكية المعتمدة</span>
          </div>
        </div>

        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم سند القبض</th>
                <th>تاريخ السداد</th>
                <th>طريقة الدفع</th>
                <th>رقم المرجع / الشيك</th>
                <th>المبلغ المسدد</th>
              </tr>
            </thead>
            <tbody>
              {statement?.payments?.length > 0 ? (
                statement.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {p.payment_number}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{p.payment_date}</td>
                    <td>{p.payment_method}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{p.transaction_reference || '-'}</td>
                    <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      +{Number(p.amount).toLocaleString()} دج
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا توجد عمليات سداد مسجلة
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
