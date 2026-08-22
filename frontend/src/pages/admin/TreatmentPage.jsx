/**
 * frontend/src/pages/admin/TreatmentPage.jsx
 * ------------------------------------------
 * سجل دورات الحرق والمعالجة الحرارية المزدوجة (+1200°C) والرقابة البيئية.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { treatmentService } from '../../services/treatmentService';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  Flame,
  Plus,
  Thermometer,
  CheckCircle2,
  RefreshCw,
  Gauge,
  Save
} from 'lucide-react';

export const TreatmentPage = () => {
  const { t } = useLanguage();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isTempModalOpen, setIsTempModalOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);

  // Forms
  const [startForm, setStartForm] = useState({
    batch_number: '',
    incinerator_unit_name: 'Four Principal EcoMed #01',
    total_charged_weight_kg: 150,
    bsd_manifest_ids_str: '1, 2',
    primary_chamber_target_temp: 900,
    secondary_chamber_target_temp: 1220,
    notes: 'Filtration céramique et neutralisation calcaire actives',
  });

  const [tempForm, setTempForm] = useState({
    primary_chamber_celsius: 890,
    secondary_chamber_celsius: 1215,
    oxygen_percentage: 9.2,
    draft_pressure_mbar: -0.45,
  });

  const [completeForm, setCompleteForm] = useState({
    bottom_ash_weight_kg: 5.5,
    fuel_consumption_liters: 32,
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    setLoading(true);
    try {
      const data = await treatmentService.getAllBatches();
      setBatches(data);
    } catch (err) {
      console.error('Failed to load treatment batches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartBatch = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ids = startForm.bsd_manifest_ids_str
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => !isNaN(n) && n > 0);

      await treatmentService.startBatch({
        batch_number: startForm.batch_number,
        incinerator_unit_name: startForm.incinerator_unit_name,
        total_charged_weight_kg: Number(startForm.total_charged_weight_kg),
        bsd_manifest_ids: ids,
        primary_chamber_target_temp: Number(startForm.primary_chamber_target_temp),
        secondary_chamber_target_temp: Number(startForm.secondary_chamber_target_temp),
        notes: startForm.notes,
      });

      setIsStartModalOpen(false);
      loadBatches();
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل بدء دورة الحرق');
    } finally {
      setSaving(false);
    }
  };

  const handleLogTemperature = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await treatmentService.logTemperature(selectedBatch.id, {
        primary_chamber_celsius: Number(tempForm.primary_chamber_celsius),
        secondary_chamber_celsius: Number(tempForm.secondary_chamber_celsius),
        oxygen_percentage: Number(tempForm.oxygen_percentage),
        draft_pressure_mbar: Number(tempForm.draft_pressure_mbar),
      });
      setIsTempModalOpen(false);
      loadBatches();
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل تسجيل درجة الحرارة');
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteBatch = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await treatmentService.completeBatch(selectedBatch.id, {
        bottom_ash_weight_kg: Number(completeForm.bottom_ash_weight_kg),
        fuel_consumption_liters: Number(completeForm.fuel_consumption_liters),
      });
      setIsCompleteModalOpen(false);
      loadBatches();
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل إنهاء دورة الحرق');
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
            <Flame className="title-icon" />
            <span>{t('treatmentTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('treatmentSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadBatches} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
          </button>
          <button
            onClick={() => {
              setStartForm((prev) => ({
                ...prev,
                batch_number: `TB-2026-BATCH-${String(batches.length + 1).padStart(3, '0')}`,
              }));
              setIsStartModalOpen(true);
            }}
            className="btn btn-primary"
            style={{ borderRadius: '0px' }}
          >
            <Plus size={16} />
            <span>{t('btnStartBatch')}</span>
          </button>
        </div>
      </div>

      {/* Batches Table Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thBatchNumber')}</th>
                <th>{t('thIncineratorUnit')}</th>
                <th>{t('thStartTime')}</th>
                <th>{t('thTreatedWeight')}</th>
                <th>{t('thSecondaryChamber')}</th>
                <th>{t('thBottomAsh')}</th>
                <th>{t('thStatus')}</th>
                <th>{t('thAuditActions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>{t('treatmentLoading')}</span>
                    </div>
                  </td>
                </tr>
              ) : batches.length > 0 ? (
                batches.map((b) => (
                  <tr key={b.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {b.batch_number}
                    </td>
                    <td>{b.incinerator_unit_name}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{b.start_time}</td>
                    <td style={{ fontWeight: 800, color: '#ea580c', fontFamily: 'var(--font-latin)' }}>
                      {b.total_charged_weight_kg} KG
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)', fontWeight: 700, color: '#dc2626' }}>
                      {b.secondary_chamber_actual_temp || b.secondary_chamber_target_temp || 1200}°C
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>
                      {b.bottom_ash_weight_kg ? `${b.bottom_ash_weight_kg} KG` : '---'}
                    </td>
                    <td>
                      <StatusBadge status={b.status} />
                    </td>
                    <td>
                      {b.status === 'IN_PROGRESS' ? (
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            onClick={() => {
                              setSelectedBatch(b);
                              setIsTempModalOpen(true);
                            }}
                            className="btn btn-secondary btn-sm"
                            title={t('btnTemp')}
                            style={{ borderRadius: '0px' }}
                          >
                            <Thermometer size={13} color="#ea580c" />
                            <span>{t('btnTemp')}</span>
                          </button>
                          <button
                            onClick={() => {
                              setSelectedBatch(b);
                              setIsCompleteModalOpen(true);
                            }}
                            className="btn btn-primary btn-sm"
                            title={t('btnFinishBatch')}
                            style={{ borderRadius: '0px' }}
                          >
                            <CheckCircle2 size={13} />
                            <span>{t('btnFinishBatch')}</span>
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
                          {t('stepCompleted')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('treatmentNoBatches')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Start New Incineration Batch Modal */}
      <Modal
        isOpen={isStartModalOpen}
        onClose={() => setIsStartModalOpen(false)}
        title={t('startBatchModalTitle')}
        maxWidth="640px"
      >
        <form onSubmit={handleStartBatch} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('thBatchNumber')}</label>
              <input
                type="text"
                required
                value={startForm.batch_number}
                onChange={(e) => setStartForm({ ...startForm, batch_number: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('startBatchTotalWeight')}</label>
              <input
                type="number"
                required
                value={startForm.total_charged_weight_kg}
                onChange={(e) => setStartForm({ ...startForm, total_charged_weight_kg: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">{t('startBatchBsdIds')}</label>
            <input
              type="text"
              required
              placeholder={t('startBatchBsdPlaceholder')}
              value={startForm.bsd_manifest_ids_str}
              onChange={(e) => setStartForm({ ...startForm, bsd_manifest_ids_str: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('startBatchPrimaryTemp')}</label>
              <input
                type="number"
                required
                value={startForm.primary_chamber_target_temp}
                onChange={(e) => setStartForm({ ...startForm, primary_chamber_target_temp: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('startBatchSecondaryTemp')}</label>
              <input
                type="number"
                required
                value={startForm.secondary_chamber_target_temp}
                onChange={(e) => setStartForm({ ...startForm, secondary_chamber_target_temp: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t('startBatchNotes')}</label>
            <input
              type="text"
              value={startForm.notes}
              onChange={(e) => setStartForm({ ...startForm, notes: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsStartModalOpen(false)}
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
              <Flame size={16} />
              <span>{saving ? t('profileSaving') : t('startBatchSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Log Temperature Modal */}
      <Modal
        isOpen={isTempModalOpen}
        onClose={() => setIsTempModalOpen(false)}
        title={`${t('logTempModalTitle')}${selectedBatch?.batch_number}`}
        maxWidth="520px"
      >
        <form onSubmit={handleLogTemperature} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('startBatchPrimaryTemp')}</label>
              <input
                type="number"
                required
                value={tempForm.primary_chamber_celsius}
                onChange={(e) => setTempForm({ ...tempForm, primary_chamber_celsius: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('startBatchSecondaryTemp')}</label>
              <input
                type="number"
                required
                value={tempForm.secondary_chamber_celsius}
                onChange={(e) => setTempForm({ ...tempForm, secondary_chamber_celsius: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('logTempOxygen')}</label>
              <input
                type="number"
                step="0.1"
                required
                value={tempForm.oxygen_percentage}
                onChange={(e) => setTempForm({ ...tempForm, oxygen_percentage: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('logTempPressure')}</label>
              <input
                type="number"
                step="0.01"
                required
                value={tempForm.draft_pressure_mbar}
                onChange={(e) => setTempForm({ ...tempForm, draft_pressure_mbar: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsTempModalOpen(false)}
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
              <Gauge size={16} />
              <span>{saving ? t('profileSaving') : t('logTempSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Batch Modal */}
      <Modal
        isOpen={isCompleteModalOpen}
        onClose={() => setIsCompleteModalOpen(false)}
        title={`${t('completeBatchModalTitle')}${selectedBatch?.batch_number}`}
        maxWidth="520px"
      >
        <form onSubmit={handleCompleteBatch} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">{t('completeBatchAshWeight')}</label>
            <input
              type="number"
              step="0.1"
              required
              value={completeForm.bottom_ash_weight_kg}
              onChange={(e) => setCompleteForm({ ...completeForm, bottom_ash_weight_kg: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label required">{t('completeBatchFuel')}</label>
            <input
              type="number"
              required
              value={completeForm.fuel_consumption_liters}
              onChange={(e) => setCompleteForm({ ...completeForm, fuel_consumption_liters: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsCompleteModalOpen(false)}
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
              <span>{saving ? t('profileSaving') : t('completeBatchSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TreatmentPage;
