/**
 * frontend/src/pages/admin/PickupsPage.jsx
 * ----------------------------------------
 * إدارة وجدولة طلبات جمع النفايات وتوجيه الشاحنات المخصصة للسائقين الميدانيين.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { pickupService } from '../../services/pickupService';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  Truck,
  Send,
  RefreshCw,
  Clock
} from 'lucide-react';

export const PickupsPage = () => {
  const { t } = useLanguage();
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');

  // Assign Driver Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [assignForm, setAssignForm] = useState({
    driver_id: '1',
    vehicle_id: '1',
    scheduled_date: new Date().toISOString().split('T')[0],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPickups();
  }, [selectedStatusFilter]);

  const loadPickups = async () => {
    setLoading(true);
    try {
      const data = await pickupService.getAllPickups(selectedStatusFilter || undefined);
      setPickups(data);
    } catch (err) {
      console.error('Failed to load pickups:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssign = (pickup) => {
    setSelectedPickup(pickup);
    setAssignForm({
      driver_id: pickup.driver_id || '1',
      vehicle_id: pickup.vehicle_id || '1',
      scheduled_date: pickup.scheduled_date || new Date().toISOString().split('T')[0],
    });
    setIsAssignModalOpen(true);
  };

  const handleSaveAssign = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await pickupService.assignDriver(
        selectedPickup.id,
        Number(assignForm.driver_id),
        Number(assignForm.vehicle_id),
        assignForm.scheduled_date
      );
      setIsAssignModalOpen(false);
      loadPickups();
    } catch (err) {
      alert(err.response?.data?.detail || t('assignFailAlert'));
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
            <Truck className="title-icon" />
            <span>{t('pickupsTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('pickupsSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadPickups} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => setSelectedStatusFilter('')}
          className={`btn btn-sm ${selectedStatusFilter === '' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0px' }}
        >
          {t('pickupsFilterAll')}
        </button>
        <button
          onClick={() => setSelectedStatusFilter('REQUESTED')}
          className={`btn btn-sm ${selectedStatusFilter === 'REQUESTED' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0px' }}
        >
          {t('pickupsFilterRequested')}
        </button>
        <button
          onClick={() => setSelectedStatusFilter('TRUCK_DISPATCHED')}
          className={`btn btn-sm ${selectedStatusFilter === 'TRUCK_DISPATCHED' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0px' }}
        >
          {t('pickupsFilterDispatched')}
        </button>
        <button
          onClick={() => setSelectedStatusFilter('COLLECTED')}
          className={`btn btn-sm ${selectedStatusFilter === 'COLLECTED' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0px' }}
        >
          {t('pickupsFilterCollected')}
        </button>
        <button
          onClick={() => setSelectedStatusFilter('RECEIVED_AT_FACILITY')}
          className={`btn btn-sm ${selectedStatusFilter === 'RECEIVED_AT_FACILITY' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0px' }}
        >
          {t('pickupsFilterReceived')}
        </button>
        <button
          onClick={() => setSelectedStatusFilter('TREATED_INCINERATED')}
          className={`btn btn-sm ${selectedStatusFilter === 'TREATED_INCINERATED' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0px' }}
        >
          {t('pickupsFilterTreated')}
        </button>
      </div>

      {/* Pickups Table Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thRequestNumber')}</th>
                <th>{t('fieldFacilityName')}</th>
                <th>{t('thScheduledDate')}</th>
                <th>{t('thWeightContainers')}</th>
                <th>{t('thDriverTruck')}</th>
                <th>{t('thStatus')}</th>
                <th>{t('thActions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>{t('pickupsLoading')}</span>
                    </div>
                  </td>
                </tr>
              ) : pickups.length > 0 ? (
                pickups.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {p.request_code || `#${p.id}`}
                    </td>
                    <td>
                      <strong>{p.facility_name}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{p.city}</div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{p.scheduled_date || p.preferred_pickup_date}</td>
                    <td>
                      <div style={{ fontWeight: 700, color: p.actual_weight_kg ? '#059669' : '#0f172a', fontFamily: 'var(--font-latin)' }}>
                        {p.actual_weight_kg ? `${p.actual_weight_kg} KG (${t('pickupsActualKg')})` : `${p.estimated_weight_kg} KG (${t('pickupsEstKg')})`}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {p.estimated_containers_count} {t('driverContainersUnit')} ({p.packaging_type})
                      </div>
                    </td>
                    <td>
                      {p.driver_name ? (
                        <div style={{ fontSize: '0.85rem' }}>
                          <strong>{p.driver_name}</strong>
                          <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'var(--font-latin)' }}>
                            {p.vehicle_plate}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{t('pickupsNotAssigned')}</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td>
                      {p.status === 'REQUESTED' || p.status === 'PENDING' ? (
                        <button
                          onClick={() => handleOpenAssign(p)}
                          className="btn btn-primary btn-sm"
                          style={{ borderRadius: '0px' }}
                        >
                          <Truck size={13} />
                          <span>{t('btnDispatchTruck')}</span>
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={13} />
                          <span>{t('pickupsInFollowup')}</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('pickupsNoMatches')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Driver & Truck Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title={`${t('assignModalTitle')}${selectedPickup?.facility_name}`}
        maxWidth="560px"
      >
        <form onSubmit={handleSaveAssign} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">{t('assignModalDriver')}</label>
            <select
              value={assignForm.driver_id}
              onChange={(e) => setAssignForm({ ...assignForm, driver_id: e.target.value })}
              className="form-select"
              style={{ borderRadius: '0px' }}
            >
              <option value="1">أحمد بن محمد (Ahmed Ben Mohamed) - Chauffeur Principal</option>
              <option value="2">كمال بوعبد الله (Kamel Bouabdallah) - Chauffeur Adjoint</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label required">{t('assignModalTruck')}</label>
            <select
              value={assignForm.vehicle_id}
              onChange={(e) => setAssignForm({ ...assignForm, vehicle_id: e.target.value })}
              className="form-select"
              style={{ borderRadius: '0px' }}
            >
              <option value="1">Iveco Daily Isotherme (01234-118-18) - Agréé ADR</option>
              <option value="2">Renault Master DASRI (05678-118-18) - Agréé ADR</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label required">{t('assignModalDate')}</label>
            <input
              type="date"
              required
              value={assignForm.scheduled_date}
              onChange={(e) => setAssignForm({ ...assignForm, scheduled_date: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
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
              <Send size={16} />
              <span>{saving ? t('profileSaving') : t('assignModalSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PickupsPage;
