/**
 * frontend/src/pages/client/ClientStatementPage.jsx
 * -------------------------------------------------
 * كشف الحساب المالي التفصيلي للمنشأة الصحية، تتبع الفواتير والمدفوعات والرصيد المتبقي.
 */

import React, { useEffect, useState } from 'react';
import { invoiceService } from '../../services/invoiceService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';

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
    return <div>جاري تحميل كشف الحساب المالي...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>💳 كشف الحساب المالي والفوترة</h2>
          <small style={{ color: '#64748b' }}>متابعة الفواتير الصادرة، المدفوعات المسددة، والرصيد الحالي</small>
        </div>

        <button
          onClick={() => window.print()}
          style={{ background: '#334155', color: '#ffffff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}
        >
          طباعة كشف الحساب 🖨️
        </button>
      </div>

      {/* Balance Summary Header */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #dc2626' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>الرصيد المالي المستحق الحالي:</span>
          <h2 style={{ margin: '4px 0 0 0', color: '#dc2626' }}>
            {Number(statement?.current_balance || 0).toLocaleString()} <span style={{ fontSize: '1rem' }}>دج</span>
          </h2>
        </div>

        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #0f5132' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>إجمالي الفواتير الصادرة:</span>
          <h3 style={{ margin: '4px 0 0 0', color: '#0f5132' }}>{statement?.invoices?.length || 0} فاتورة</h3>
        </div>

        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #16a34a' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>إجمالي عمليات السداد المعتمدة:</span>
          <h3 style={{ margin: '4px 0 0 0', color: '#16a34a' }}>{statement?.payments?.length || 0} دفعة</h3>
        </div>
      </div>

      {/* Invoices List */}
      <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
        <h3 style={{ marginTop: 0, color: '#0f172a' }}>📄 الفواتير الصادرة</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b' }}>
              <th style={{ padding: '10px' }}>رقم الفاتورة</th>
              <th style={{ padding: '10px' }}>تاريخ الإصدار</th>
              <th style={{ padding: '10px' }}>تاريخ الاستحقاق</th>
              <th style={{ padding: '10px' }}>المبلغ الإجمالي (TTC)</th>
              <th style={{ padding: '10px' }}>المبلغ المسدد</th>
              <th style={{ padding: '10px' }}>المتبقي</th>
              <th style={{ padding: '10px' }}>الحالة</th>
            </tr>
          </thead>
          <tbody>
            {statement?.invoices?.length > 0 ? (
              statement.invoices.map((inv) => (
                <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{inv.invoice_number}</td>
                  <td style={{ padding: '10px' }}>{inv.issue_date}</td>
                  <td style={{ padding: '10px' }}>{inv.due_date}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{Number(inv.total_ttc).toLocaleString()} دج</td>
                  <td style={{ padding: '10px', color: '#16a34a' }}>{Number(inv.paid_amount).toLocaleString()} دج</td>
                  <td style={{ padding: '10px', color: '#dc2626', fontWeight: 'bold' }}>{Number(inv.balance_due).toLocaleString()} دج</td>
                  <td style={{ padding: '10px' }}>
                    <StatusBadge status={inv.status} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8' }}>
                  لا توجد فواتير صادرة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Payments History */}
      <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <h3 style={{ marginTop: 0, color: '#0f172a' }}>💵 سجل المدفوعات والتحويلات البنكية</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b' }}>
              <th style={{ padding: '10px' }}>رقم سند القبض</th>
              <th style={{ padding: '10px' }}>تاريخ السداد</th>
              <th style={{ padding: '10px' }}>طريقة الدفع</th>
              <th style={{ padding: '10px' }}>رقم المرجع / الشيك</th>
              <th style={{ padding: '10px' }}>المبلغ المسدد</th>
            </tr>
          </thead>
          <tbody>
            {statement?.payments?.length > 0 ? (
              statement.payments.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{p.payment_number}</td>
                  <td style={{ padding: '10px' }}>{p.payment_date}</td>
                  <td style={{ padding: '10px' }}>{p.payment_method}</td>
                  <td style={{ padding: '10px' }}>{p.transaction_reference || '-'}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold', color: '#16a34a' }}>
                    +{Number(p.amount).toLocaleString()} دج
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8' }}>
                  لا توجد عمليات سداد مسجلة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClientStatementPage;
