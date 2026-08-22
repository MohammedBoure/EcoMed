/**
 * frontend/src/pages/client/ClientCertificatesPage.jsx
 * ----------------------------------------------------
 * أرشيف شهادات الإتلاف الرسمية المزودة برمز QR مع إمكانية التحميل والطباعة.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { certificateService } from '../../services/certificateService';
import { useAuth } from '../../context/AuthContext';
import QRViewerModal from '../../components/common/QRViewerModal';
import {
  Award,
  QrCode,
  Download,
  RefreshCw
} from 'lucide-react';

export const ClientCertificatesPage = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertForQR, setSelectedCertForQR] = useState(null);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    setLoading(true);
    try {
      const clientId = user?.client_id || 1;
      const data = await certificateService.getClientCertificates(clientId);
      setCertificates(data);
    } catch (err) {
      console.error('Failed to load certificates:', err);
    } finally {
      setLoading(false);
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
      alert('PDF generation mock ready for printing.');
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
            <span>{t('certsTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('certsSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadCertificates} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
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
                <th>{t('thBsdRef')}</th>
                <th>{t('thIssueDate')}</th>
                <th>{t('thBurnedWeight')}</th>
                <th>{t('thQrCode')}</th>
                <th>{t('thDownloadDoc')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>{t('certsLoading')}</span>
                    </div>
                  </td>
                </tr>
              ) : certificates.length > 0 ? (
                certificates.map((cert) => (
                  <tr key={cert.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {cert.certificate_number}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{cert.bsd_number || 'BSD-2026-001'}</td>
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
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('certsNoRecords')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Viewer Modal */}
      <QRViewerModal
        isOpen={Boolean(selectedCertForQR)}
        onClose={() => setSelectedCertForQR(null)}
        certificate={selectedCertForQR}
      />
    </div>
  );
};

export default ClientCertificatesPage;
