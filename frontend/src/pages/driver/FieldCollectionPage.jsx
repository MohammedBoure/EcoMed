/**
 * frontend/src/pages/driver/FieldCollectionPage.jsx
 * -------------------------------------------------
 * نموذج تسجيل الاستلام الميداني للنفايات (إدخال الوزن الموزون، التوقيع الرقمي لمسؤول المخبر).
 */

import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { manifestService } from '../../services/manifestService';
import { useAuth } from '../../context/AuthContext';
import SignatureCanvas from '../../components/common/SignatureCanvas';
import {
  PenTool,
  Scale,
  Building2,
  CheckCircle2,
  ArrowRight,
  Save
} from 'lucide-react';

export const FieldCollectionPage = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const pickupId = searchParams.get('pickup_id') || '1';
  const clientId = searchParams.get('client_id') || '1';
  const facilityName = searchParams.get('facility') || 'Clinique Centrale';

  const [certifiedWeight, setCertifiedWeight] = useState('');
  const [containersCount, setContainersCount] = useState('2');
  const [wasteTypeId, setWasteTypeId] = useState('1');
  const [packagingType, setPackagingType] = useState('YELLOW_BOX');
  const [clientSupervisorName, setClientSupervisorName] = useState('');
  const [clientSignature, setClientSignature] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientSignature) {
      alert(t('collectSignAlert'));
      return;
    }

    setLoading(true);
    try {
      await manifestService.recordFieldPickup({
        pickup_request_id: Number(pickupId),
        client_id: Number(clientId),
        waste_type_id: Number(wasteTypeId),
        driver_id: user?.id || 1,
        vehicle_id: 1,
        certified_weight_kg: Number(certifiedWeight),
        containers_count: Number(containersCount),
        client_supervisor_name: clientSupervisorName || 'المسؤول الميداني',
        packaging_type: packagingType,
        client_signature_data: clientSignature,
        notes,
      });

      setSuccess(true);
    } catch (err) {
      alert(err.response?.data?.detail || t('collectFailAlert'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ maxWidth: '600px', margin: '3rem auto' }}>
        <div className="card" style={{ borderRadius: '0px' }}>
          <div className="card-body" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '0px',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
              }}
            >
              <CheckCircle2 size={36} />
            </div>

            <h2 style={{ color: '#0f766e', margin: '0 0 0.5rem 0', fontSize: '1.4rem', fontWeight: 800 }}>
              {t('collectSuccessTitle')}
            </h2>
            <p style={{ color: '#475569', marginBottom: '2rem', lineHeight: 1.6 }}>
              {t('collectSuccessDesc')} ({certifiedWeight} {t('kgUnit')})
            </p>

            <button
              onClick={() => navigate('/driver/dashboard')}
              className="btn btn-primary btn-lg"
              style={{ borderRadius: '0px' }}
            >
              <ArrowRight size={18} />
              <span>{t('btnBackToRoute')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="card" style={{ borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <PenTool size={20} color="#0f766e" />
            <span>{t('collectTitle')}</span>
          </div>
        </div>

        <div className="card-body">
          {/* Facility Pill */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '0px',
              padding: '0.85rem 1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building2 size={18} color="#0f766e" />
              <strong style={{ color: '#0f172a' }}>{facilityName}</strong>
            </div>
            <span className="badge badge-info" style={{ borderRadius: '0px' }}>{t('collectRequestPill')}{pickupId}</span>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Prominent Certified Weight Input */}
            <div className="form-group">
              <label className="form-label required" style={{ fontSize: '1rem', fontWeight: 700, color: '#0f766e' }}>
                <Scale size={18} />
                <span>{t('collectScaleWeight')}</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                placeholder="Ex: 18.5"
                value={certifiedWeight}
                onChange={(e) => setCertifiedWeight(e.target.value)}
                className="form-input"
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  textAlign: 'center',
                  padding: '0.75rem',
                  borderColor: '#0f766e',
                  borderRadius: '0px',
                  fontFamily: 'var(--font-latin)',
                }}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">{t('collectWasteType')}</label>
                <select
                  value={wasteTypeId}
                  onChange={(e) => setWasteTypeId(e.target.value)}
                  className="form-select"
                  style={{ borderRadius: '0px' }}
                >
                  <option value="1">{t('termDASRISharps')}</option>
                  <option value="2">{t('termDASRIInfectious')}</option>
                  <option value="3">{t('termExpiredPharma')}</option>
                  <option value="4">{t('termLabChemical')}</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label required">{t('collectPackaging')}</label>
                <select
                  value={packagingType}
                  onChange={(e) => setPackagingType(e.target.value)}
                  className="form-select"
                  style={{ borderRadius: '0px' }}
                >
                  <option value="YELLOW_BOX">{t('packYellowBox')}</option>
                  <option value="SPECIAL_BAG">{t('packSpecialBag')}</option>
                  <option value="SAFETY_BOX_SHARPS">{t('packSafetyBox')}</option>
                  <option value="DRUM">{t('packDrum')}</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">{t('collectContainersCount')}</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={containersCount}
                  onChange={(e) => setContainersCount(e.target.value)}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label required">{t('collectSupervisorName')}</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Dr. Karim Belkacem"
                  value={clientSupervisorName}
                  onChange={(e) => setClientSupervisorName(e.target.value)}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>
            </div>

            {/* Signature Canvas */}
            <div className="form-group">
              <SignatureCanvas
                label={t('collectSignatureLabel')}
                onSave={(dataUrl) => setClientSignature(dataUrl)}
                onClear={() => setClientSignature(null)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('collectNotes')}</label>
              <input
                type="text"
                placeholder={t('collectNotesPlaceholder')}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ marginTop: '0.5rem', borderRadius: '0px' }}
            >
              <Save size={18} />
              <span>{loading ? t('collectSubmitting') : t('btnSaveRecordBSD')}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FieldCollectionPage;
