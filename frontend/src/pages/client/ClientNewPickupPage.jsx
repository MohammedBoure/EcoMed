/**
 * frontend/src/pages/client/ClientNewPickupPage.jsx
 * --------------------------------------------------
 * نموذج تقديم طلب جمع نفايات طبية جديد من قبل المنشأة الصحية المتعاقدة.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { pickupService } from '../../services/pickupService';
import { useAuth } from '../../context/AuthContext';
import {
  PlusCircle,
  Send,
  CheckCircle2
} from 'lucide-react';

export const ClientNewPickupPage = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    waste_type_id: 1,
    estimated_weight_kg: 20,
    estimated_containers_count: 2,
    packaging_type: 'YELLOW_BOX',
    preferred_pickup_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    urgency: 'NORMAL',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await pickupService.createPickup({
        client_id: user?.client_id || 1,
        waste_type_id: Number(formData.waste_type_id),
        estimated_weight_kg: Number(formData.estimated_weight_kg),
        estimated_containers_count: Number(formData.estimated_containers_count),
        packaging_type: formData.packaging_type,
        preferred_pickup_date: formData.preferred_pickup_date,
        urgency: formData.urgency,
        notes: formData.notes,
      });

      setSuccessMsg(t('newPickupSuccess'));
      setTimeout(() => {
        navigate('/client/portal');
      }, 2000);
    } catch (err) {
      alert(err.response?.data?.detail || t('newPickupFail'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="card" style={{ borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <PlusCircle size={20} color="#0f766e" />
            <span>{t('newPickupTitle')}</span>
          </div>
        </div>

        <div className="card-body">
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            {t('newPickupDesc')}
          </p>

          {successMsg && (
            <div className="alert-box alert-success" style={{ marginBottom: '1.5rem', borderRadius: '0px' }}>
              <CheckCircle2 className="alert-icon" />
              <div>{successMsg}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">{t('collectWasteType')}</label>
                <select
                  value={formData.waste_type_id}
                  onChange={(e) => setFormData({ ...formData, waste_type_id: e.target.value })}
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
                  value={formData.packaging_type}
                  onChange={(e) => setFormData({ ...formData, packaging_type: e.target.value })}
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
                <label className="form-label required">{t('quoteEstimatedKg')}</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.estimated_weight_kg}
                  onChange={(e) => setFormData({ ...formData, estimated_weight_kg: e.target.value })}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label required">{t('collectContainersCount')}</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.estimated_containers_count}
                  onChange={(e) => setFormData({ ...formData, estimated_containers_count: e.target.value })}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">{t('newPickupPreferredDate')}</label>
                <input
                  type="date"
                  required
                  value={formData.preferred_pickup_date}
                  onChange={(e) => setFormData({ ...formData, preferred_pickup_date: e.target.value })}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label required">{t('newPickupUrgency')}</label>
                <select
                  value={formData.urgency}
                  onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                  className="form-select"
                  style={{ borderRadius: '0px' }}
                >
                  <option value="NORMAL">{t('urgencyNormal')}</option>
                  <option value="URGENT">{t('urgencyUrgent')}</option>
                  <option value="CRITICAL">{t('urgencyCritical')}</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('newPickupDriverNotes')}</label>
              <textarea
                rows="3"
                placeholder={t('newPickupNotesPlaceholder')}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
              <Send size={18} />
              <span>{loading ? t('newPickupSubmitting') : t('btnSendPickup')}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClientNewPickupPage;
