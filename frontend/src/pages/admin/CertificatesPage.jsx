/**
 * frontend/src/pages/admin/CertificatesPage.jsx
 * ---------------------------------------------
 * إدارة شهادات الإتلاف الرسمية المزودة بـ QR Code مشفر ومجهزة للطباعة كـ PDF.
 */

import React, { useEffect, useState } from 'react';
import { certificateService } from '../../services/certificateService';
import { clientService } from '../../services/clientService';
import { treatmentService } from '../../services/treatmentService';
import Modal from '../../components/common/Modal';
import QRViewerModal from '../../components/common/QRViewerModal';
import {
  Award,
  QrCode,
  Download,
  Plus,
  RefreshCw,
  FileText,
  Building2,
  Flame,
  ShieldCheck,
  Scale
} from 'lucide-react';

export const CertificatesPage = () => {
  const [certificates, setCertificates] = useState([]);
  const [clients, setClients] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [selectedCertForQR, setSelectedCertForQR] = useState(null);

  const [formData, setFormData] = useState({
    client_id: '',
    treatment_batch_id: '',
    bsd_id: 1,
    total_weight_kg: 25,
    waste_description: 'نفايات علاجية ومعدية حادة DASRI تم حرقها في الحجرة المزدوجة +1200°C',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [clientList, batchList] = await Promise.all([
        clientService.getClients(),
        treatmentService.getBatches(),
      ]);
      setClients(clientList);
      setBatches(batchList);

      if (clientList.length > 0) {
        const certList = await certificateService.getClientCertificates(clientList[0].id);
        setCertificates(certList);
        setFormData((prev) => ({
          ...prev,
          client_id: clientList[0].id,
          treatment_batch_id: batchList[0]?.id || 1,
        }));
      }
    } catch (err) {
      console.error('Error loading certificates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueCertificate = async (e) => {
    e.preventDefault();
    try {
      await certificateService.issueCertificate({
        ...formData,
        client_id: Number(formData.client_id),
        treatment_batch_id: Number(formData.treatment_batch_id),
        bsd_id: Number(formData.bsd_id),
        total_weight_kg: Number(formData.total_weight_kg),
      });
      setIsIssueModalOpen(false);
      loadData();
      alert('تم إصدار شهادة الإتلاف وتوليد الـ QR Code المشفر بنجاح!');
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل إصدار شهادة الإتلاف');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Award className="title-icon" />
            <span>شهادات الإتلاف والحرق الرسمية (Certificats d'incinération)</span>
          </h1>
          <p className="page-subtitle">
            إصدار وتوثيق الشهادات المشفرة برمز QR المعتمد أمام مفتشيات البيئة والصحة
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => setIsIssueModalOpen(true)} className="btn btn-primary">
            <Plus size={16} />
            <span>إصدار شهادة إتلاف جديدة</span>
          </button>
        </div>
      </div>

      {/* Certificates Table Card */}
      <div className="card">
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم الشهادة الرسمية</th>
                <th>استمارة الـ BSD</th>
                <th>دفعة الحرق</th>
                <th>تاريخ الإصدار</th>
                <th>الوزن المحروق</th>
                <th>فحص الـ QR</th>
                <th>الحالة</th>
                <th>تحميل PDF</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>جاري تحميل شهادات الإتلاف...</span>
                    </div>
                  </td>
                </tr>
              ) : certificates.length > 0 ? (
                certificates.map((cert) => (
                  <tr key={cert.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {cert.certificate_number}
                    </td>
                    <td className="cell-code">{cert.bsd_number}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{cert.batch_number}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{cert.issue_date}</td>
                    <td style={{ fontWeight: 700, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      {cert.total_weight_kg} KG
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedCertForQR(cert)}
                        className="btn btn-secondary btn-sm"
                      >
                        <QrCode size={13} />
                        <span>عرض QR</span>
                      </button>
                    </td>
                    <td>
                      <span className="badge badge-success">
                        <span className="badge-dot"></span>
                        <span>معتمدة رسمياً</span>
                      </span>
                    </td>
                    <td>
                      <a
                        href={certificateService.getPdfDownloadUrl(cert.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary btn-sm"
                      >
                        <Download size={13} />
                        <span>PDF</span>
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا توجد شهادات إتلاف صادرة حالياً
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Issue Certificate Modal */}
      <Modal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        title="إصدار شهادة إتلاف وحرق رسمية معتمدة"
        maxWidth="600px"
      >
        <form onSubmit={handleIssueCertificate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">المنشأة الصحية المستفيدة</label>
            <select
              value={formData.client_id}
              onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
              className="form-select"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.facility_name} ({c.client_code})
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">دفعة الحرق المنجزة (+1200°C)</label>
              <select
                value={formData.treatment_batch_id}
                onChange={(e) => setFormData({ ...formData, treatment_batch_id: e.target.value })}
                className="form-select"
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batch_number} ({b.total_waste_weight_kg} KG)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label required">الوزن الإجمالي المحروق (كغ)</label>
              <input
                type="number"
                required
                min="0.1"
                step="0.1"
                value={formData.total_weight_kg}
                onChange={(e) => setFormData({ ...formData, total_weight_kg: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">وصف أصناف النفايات المحروقة</label>
            <textarea
              rows="3"
              value={formData.waste_description}
              onChange={(e) => setFormData({ ...formData, waste_description: e.target.value })}
              className="form-input"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsIssueModalOpen(false)}
              className="btn btn-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              <Award size={16} />
              <span>إصدار الشهادة وتوليد QR</span>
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
