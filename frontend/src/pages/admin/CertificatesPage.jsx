/**
 * frontend/src/pages/admin/CertificatesPage.jsx
 * ----------------------------------------------
 * إصدار وتوثيق شهادات الإتلاف الرسمية المزودة برمز QR المشفر والمسجلة مركزياً.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { certificateService } from '../../services/certificateService';
import { clientService } from '../../services/clientService';
import { treatmentService } from '../../services/treatmentService';
import QRViewerModal from '../../components/common/QRViewerModal';
import Modal from '../../components/common/Modal';
import {
  Award,
  Plus,
  QrCode,
  Download,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export const CertificatesPage = () => {
  const { t } = useLanguage();
  const [certificates, setCertificates] = useState([]);
  const [clients, setClients] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Issue Certificate Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCertForQR, setSelectedCertForQR] = useState(null);

  const [certForm, setCertForm] = useState({
    client_id: '',
    treatment_batch_id: '',
    total_weight_kg: 50,
    waste_description: 'DASRI - نفايات أنشطة علاجية معدية وحادة تم حرقها في درجة حرارة تفوق 1200 مئوية',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [certsData, clientsData, batchesData] = await Promise.all([
        certificateService.getAllCertificates(),
        clientService.getAllClients(),
        treatmentService.getAllBatches(),
      ]);
      setCertificates(certsData);
      setClients(clientsData);
      setBatches(batchesData);
      if (clientsData.length > 0 && batchesData.length > 0) {
        setCertForm((prev) => ({
          ...prev,
          client_id: clientsData[0].id,
          treatment_batch_id: batchesData[0].id,
        }));
      }
    } catch (err) {
      console.error('Failed to load certificates data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueCertificate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await certificateService.issueCertificate({
        client_id: Number(certForm.client_id),
        treatment_batch_id: Number(certForm.treatment_batch_id),
        total_weight_kg: Number(certForm.total_weight_kg),
        waste_description: certForm.waste_description,
      });

      alert(t('issueCertSuccessAlert'));
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.detail || t('issueCertFailAlert'));
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = async (certId, certNumber) => {
    try {
      const blob = await certificateService.downloadPDF(certId);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Certificat-${certNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      window.print();
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Award className="title-icon" />
            <span>{t('adminCertsTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('adminCertsSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadData} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
          </button>
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary" style={{ borderRadius: '0px' }}>
            <Plus size={16} />
            <span>{t('btnNewCertificate')}</span>
          </button>
        </div>
      </div>

      {/* Certificates Table Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thCertNumber')}</th>
                <th>{t('fieldFacilityName')}</th>
                <th>{t('thBatchRef')}</th>
                <th>{t('thIssueDate')}</th>
                <th>{t('thBurnedWeight')}</th>
                <th>{t('thQrCheck')}</th>
                <th>{t('thDownloadAction')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>{t('adminCertsLoading')}</span>
                    </div>
                  </td>
                </tr>
              ) : certificates.length > 0 ? (
                certificates.map((cert) => (
                  <tr key={cert.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {cert.certificate_number}
                    </td>
                    <td>
                      <strong>{cert.facility_name}</strong>
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{cert.batch_number || 'TB-2026-001'}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{cert.issue_date}</td>
                    <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      {cert.total_weight_kg} KG
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedCertForQR(cert)}
                        className="btn btn-secondary btn-sm"
                        style={{ borderRadius: '0px' }}
                      >
                        <QrCode size={14} color="#0f766e" />
                        <span>{t('btnViewQR')}</span>
                      </button>
                    </td>
                    <td>
                      <button
                        onClick={() => handleDownloadPDF(cert.id, cert.certificate_number)}
                        className="btn btn-primary btn-sm"
                        style={{ borderRadius: '0px' }}
                      >
                        <Download size={13} />
                        <span>{t('btnDownloadPdf')}</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('adminCertsNoRecords')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Issue Certificate Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={t('issueCertModalTitle')}
        maxWidth="640px"
      >
        <form onSubmit={handleIssueCertificate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">{t('issueCertBeneficiary')}</label>
            <select
              value={certForm.client_id}
              onChange={(e) => setCertForm({ ...certForm, client_id: e.target.value })}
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
              <label className="form-label required">{t('issueCertBatch')}</label>
              <select
                value={certForm.treatment_batch_id}
                onChange={(e) => setCertForm({ ...certForm, treatment_batch_id: e.target.value })}
                className="form-select"
                style={{ borderRadius: '0px' }}
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batch_number} ({b.total_charged_weight_kg} KG)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label required">{t('issueCertTotalWeight')}</label>
              <input
                type="number"
                step="0.1"
                required
                value={certForm.total_weight_kg}
                onChange={(e) => setCertForm({ ...certForm, total_weight_kg: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">{t('issueCertWasteDesc')}</label>
            <textarea
              rows="3"
              required
              value={certForm.waste_description}
              onChange={(e) => setCertForm({ ...certForm, waste_description: e.target.value })}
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
              <Sparkles size={16} />
              <span>{saving ? t('profileSaving') : t('issueCertSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* QR Viewer Modal */}
      <QRViewerModal
        isOpen={Boolean(selectedCertForQR)}
        onClose={() => setSelectedCertForQR(null)}
        certificate={selectedCertForQR}
      />
    </div>
  );
};

export default CertificatesPage;
