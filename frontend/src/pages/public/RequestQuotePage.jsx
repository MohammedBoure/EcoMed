/**
 * frontend/src/pages/public/RequestQuotePage.jsx
 * ----------------------------------------------
 * نموذج طلب تسعيرة سريعة وإبرام اتفاقية معالجة جديدة (Devis en ligne).
 */

import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { publicService } from '../../services/publicService';
import {
  FileText,
  Send,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const RequestQuotePage = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    facility_name: '',
    contact_person: '',
    phone: '',
    email: '',
    facility_type: 'CLINIC',
    city: 'Jijel',
    estimated_monthly_kg: 30,
    waste_types_selected: ['DASRI_INFECTIOUS'],
  });
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await publicService.requestQuote({
        ...formData,
        estimated_monthly_kg: Number(formData.estimated_monthly_kg),
      });
      setSuccessMsg(t('quoteSuccessMsg'));
      setFormData({
        facility_name: '',
        contact_person: '',
        phone: '',
        email: '',
        facility_type: 'CLINIC',
        city: 'Jijel',
        estimated_monthly_kg: 30,
        waste_types_selected: ['DASRI_INFECTIOUS'],
      });
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || t('quoteErrorMsg'));
    } finally {
      setLoading(false);
    }
  };

  const toggleWaste = (type) => {
    const current = formData.waste_types_selected;
    if (current.includes(type)) {
      setFormData({ ...formData, waste_types_selected: current.filter((t) => t !== type) });
    } else {
      setFormData({ ...formData, waste_types_selected: [...current, type] });
    }
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto' }}>
      <div className="card" style={{ borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <FileText size={20} color="#0f766e" />
            <span>{t('quotePageTitle')}</span>
          </div>
        </div>

        <div className="card-body">
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            {t('quotePageDesc')}
          </p>

          {successMsg && (
            <div className="alert-box alert-success" style={{ borderRadius: '0px' }}>
              <CheckCircle2 className="alert-icon" />
              <div>{successMsg}</div>
            </div>
          )}
          {errorMsg && (
            <div className="alert-box alert-danger" style={{ borderRadius: '0px' }}>
              <AlertCircle className="alert-icon" />
              <div>{errorMsg}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label required">{t('quoteFacilityName')}</label>
              <input
                type="text"
                required
                placeholder={t('quoteFacilityNamePlaceholder')}
                value={formData.facility_name}
                onChange={(e) => setFormData({ ...formData, facility_name: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">{t('quoteFacilityType')}</label>
                <select
                  value={formData.facility_type}
                  onChange={(e) => setFormData({ ...formData, facility_type: e.target.value })}
                  className="form-select"
                  style={{ borderRadius: '0px' }}
                >
                  <option value="CLINIC">{t('facilityClinic')}</option>
                  <option value="LABORATORY">{t('facilityLaboratory')}</option>
                  <option value="PHARMACY">{t('facilityPharmacy')}</option>
                  <option value="HOSPITAL">{t('facilityHospital')}</option>
                  <option value="DENTAL_OFFICE">{t('facilityDental')}</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label required">{t('quoteCity')}</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">{t('quoteContactPerson')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('quoteContactPlaceholder')}
                  value={formData.contact_person}
                  onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label required">{t('quotePhone')}</label>
                <input
                  type="tel"
                  required
                  placeholder={t('quotePhonePlaceholder')}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">{t('quoteEmail')}</label>
                <input
                  type="email"
                  placeholder={t('quoteEmailPlaceholder')}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('quoteEstimatedKg')}</label>
                <input
                  type="number"
                  min="1"
                  value={formData.estimated_monthly_kg}
                  onChange={(e) => setFormData({ ...formData, estimated_monthly_kg: e.target.value })}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('quoteWasteTypes')}</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginTop: '0.25rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.waste_types_selected.includes('DASRI_INFECTIOUS')}
                    onChange={() => toggleWaste('DASRI_INFECTIOUS')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>{t('calcWasteInfectious')}</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.waste_types_selected.includes('DASRI_SHARPS')}
                    onChange={() => toggleWaste('DASRI_SHARPS')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>{t('calcWasteSharps')}</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.waste_types_selected.includes('EXPIRED_PHARMA')}
                    onChange={() => toggleWaste('EXPIRED_PHARMA')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>{t('calcWastePharma')}</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.waste_types_selected.includes('LAB_CHEMICAL')}
                    onChange={() => toggleWaste('LAB_CHEMICAL')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>{t('calcWasteChemical')}</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ marginTop: '0.75rem', borderRadius: '0px' }}
            >
              <Send size={18} />
              <span>{loading ? t('quoteSending') : t('btnSendQuote')}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RequestQuotePage;
