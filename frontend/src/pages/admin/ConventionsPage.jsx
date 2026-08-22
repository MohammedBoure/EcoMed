/**
 * frontend/src/pages/admin/ConventionsPage.jsx
 * --------------------------------------------
 * إدارة الاتفاقيات والعقود السنوية الإلزامية وتنبيهات العقود الموشكة على الانتهاء.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { conventionService } from '../../services/conventionService';
import { clientService } from '../../services/clientService';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  FileText,
  Plus,
  AlertTriangle,
  RefreshCw,
  Save
} from 'lucide-react';

export const ConventionsPage = () => {
  const { t } = useLanguage();
  const [conventions, setConventions] = useState([]);
  const [expiringAlerts, setExpiringAlerts] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Convention Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [convForm, setConvForm] = useState({
    client_id: '',
    convention_number: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    fixed_annual_fee_dzd: 60000,
    rate_per_kg_dzd: 120,
    terms_text: '',
    auto_renew: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [convData, alertsData, clientsData] = await Promise.all([
        conventionService.getAllConventions(),
        conventionService.getExpiringConventions(30),
        clientService.getAllClients(),
      ]);
      setConventions(convData);
      setExpiringAlerts(alertsData);
      setClients(clientsData);
      if (clientsData.length > 0) {
        setConvForm((prev) => ({
          ...prev,
          client_id: clientsData[0].id,
          convention_number: `CONV-2026-${String(convData.length + 1).padStart(3, '0')}`,
        }));
      }
    } catch (err) {
      console.error('Failed to load conventions data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateConvention = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await conventionService.createConvention({
        ...convForm,
        client_id: Number(convForm.client_id),
        fixed_annual_fee_dzd: Number(convForm.fixed_annual_fee_dzd),
        rate_per_kg_dzd: Number(convForm.rate_per_kg_dzd),
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.detail || t('convFailAlert'));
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
            <FileText className="title-icon" />
            <span>{t('conventionsTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('conventionsSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadData} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
          </button>
          <button
            onClick={() => {
              setConvForm((prev) => ({
                ...prev,
                convention_number: `CONV-2026-${String(conventions.length + 1).padStart(3, '0')}`,
              }));
              setIsModalOpen(true);
            }}
            className="btn btn-primary"
            style={{ borderRadius: '0px' }}
          >
            <Plus size={16} />
            <span>{t('btnNewConvention')}</span>
          </button>
        </div>
      </div>

      {/* Expiring Soon Alert Banner */}
      {expiringAlerts.length > 0 && (
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '0px',
            padding: '1.25rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '0px',
              backgroundColor: '#fef3c7',
              color: '#d97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <AlertTriangle size={20} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 4px 0', color: '#92400e', fontSize: '1rem', fontWeight: 800 }}>
              {t('conventionsAlertTitle')} ({expiringAlerts.length})
            </h4>
            <p style={{ margin: '0 0 8px 0', color: '#b45309', fontSize: '0.86rem' }}>
              {t('conventionsAlertDesc')}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {expiringAlerts.map((item) => (
                <span
                  key={item.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #fcd34d',
                    padding: '3px 8px',
                    borderRadius: '0px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: '#92400e',
                  }}
                >
                  {item.facility_name} ({t('conventionsExpiringIn')} {item.days_remaining} {t('daysUnit')})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Conventions Table Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thContractNumber')}</th>
                <th>{t('thFacilityName')}</th>
                <th>{t('thStartDate')}</th>
                <th>{t('thEndDate')}</th>
                <th>{t('thDurationRemaining')}</th>
                <th>{t('thAnnualFee')}</th>
                <th>{t('thStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>{t('conventionsLoading')}</span>
                    </div>
                  </td>
                </tr>
              ) : conventions.length > 0 ? (
                conventions.map((c) => (
                  <tr key={c.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {c.convention_number}
                    </td>
                    <td>
                      <strong>{c.facility_name}</strong>
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{c.start_date}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{c.end_date}</td>
                    <td style={{ fontWeight: 700, color: c.days_remaining <= 30 ? '#dc2626' : '#059669' }}>
                      {c.days_remaining} {t('daysUnit')}
                    </td>
                    <td style={{ fontWeight: 800, color: '#0f766e', fontFamily: 'var(--font-latin)' }}>
                      {Number(c.fixed_annual_fee_dzd).toLocaleString()} {t('currencyDZD')}
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('conventionsNoConventions')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Convention Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={t('convModalTitle')}
        maxWidth="640px"
      >
        <form onSubmit={handleCreateConvention} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">{t('convModalClient')}</label>
            <select
              value={convForm.client_id}
              onChange={(e) => setConvForm({ ...convForm, client_id: e.target.value })}
              className="form-select"
              style={{ borderRadius: '0px' }}
            >
              {clients.map((cli) => (
                <option key={cli.id} value={cli.id}>
                  {cli.facility_name} ({cli.client_code})
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('thContractNumber')}</label>
              <input
                type="text"
                required
                value={convForm.convention_number}
                onChange={(e) => setConvForm({ ...convForm, convention_number: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('convModalFixedFee')}</label>
              <input
                type="number"
                required
                value={convForm.fixed_annual_fee_dzd}
                onChange={(e) => setConvForm({ ...convForm, fixed_annual_fee_dzd: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('convModalStart')}</label>
              <input
                type="date"
                required
                value={convForm.start_date}
                onChange={(e) => setConvForm({ ...convForm, start_date: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('convModalEnd')}</label>
              <input
                type="date"
                required
                value={convForm.end_date}
                onChange={(e) => setConvForm({ ...convForm, end_date: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">{t('convModalRatePerKg')}</label>
            <input
              type="number"
              required
              value={convForm.rate_per_kg_dzd}
              onChange={(e) => setConvForm({ ...convForm, rate_per_kg_dzd: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">{t('convModalTerms')}</label>
            <textarea
              rows="2"
              placeholder={t('convModalAutoRenew')}
              value={convForm.terms_text}
              onChange={(e) => setConvForm({ ...convForm, terms_text: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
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
              <span>{saving ? t('profileSaving') : t('convModalSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ConventionsPage;
