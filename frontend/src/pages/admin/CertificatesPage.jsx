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
        // تحميل شهادات أول عميل كمثال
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>🛡️ شهادات الإتلاف والحرق الرسمية (Certificats d'incinération)</h2>
          <small style={{ color: '#64748b' }}>شهادات رسمية مشفرة بـ QR Code معتمدة لدى مفتشيات البيئة والصحة</small>
        </div>
        <button
          onClick={() => setIsIssueModalOpen(true)}
          style={{ background: '#0f5132', color: '#ffffff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          ➕ إصدار شهادة إتلاف جديدة
        </button>
      </div>

      {/* Certificates Table */}
      <div style={{ background: '#ffffff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px' }}>رقم الشهادة</th>
              <th style={{ padding: '12px' }}>استمارة الـ BSD</th>
              <th style={{ padding: '12px' }}>دفعة الحرق</th>
              <th style={{ padding: '12px' }}>تاريخ الإصدار</th>
              <th style={{ padding: '12px' }}>الوزن المحروق</th>
              <th style={{ padding: '12px' }}>فحص QR المفتشين</th>
              <th style={{ padding: '12px' }}>الحالة</th>
              <th style={{ padding: '12px' }}>تحميل PDF</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>جاري التحميل...</td>
              </tr>
            ) : certificates.length > 0 ? (
              certificates.map((cert) => (
                <tr key={cert.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#0f5132' }}>{cert.certificate_number}</td>
                  <td style={{ padding: '12px' }}>{cert.bsd_number}</td>
                  <td style={{ padding: '12px' }}>{cert.batch_number}</td>
                  <td style={{ padding: '12px' }}>{cert.issue_date}</td>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{cert.total_weight_kg} KG</td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => setSelectedCertForQR(cert)}
                      style={{ padding: '4px 10px', background: '#ecfdf5', color: '#047857', border: '1px solid #10b981', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      عرض رمز QR 📱
                    </button>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ background: '#dcfce7', color: '#166534', padding: '3px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                      معتمدة
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <a
                      href={certificateService.getPdfDownloadUrl(cert.id)}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        background: '#0f172a',
                        color: '#ffffff',
                        borderRadius: '4px',
                        textDecoration: 'none',
                        fontSize: '0.85rem',
                      }}
                    >
                      تنزيل PDF 📥
                    </a>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  لا توجد شهادات إتلاف مسجلة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Issue Certificate Modal */}
      <Modal isOpen={isIssueModalOpen} onClose={() => setIsIssueModalOpen(false)} title="إصدار شهادة إتلاف وحرق رسمية">
        <form onSubmit={handleIssueCertificate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>المنشأة الصحية *</label>
            <select
              value={formData.client_id}
              onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              required
            >
              {clients.map((cli) => (
                <option key={cli.id} value={cli.id}>
                  {cli.facility_name} ({cli.client_code})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>دفعة الحرق المرتبطة *</label>
              <select
                value={formData.treatment_batch_id}
                onChange={(e) => setFormData({ ...formData, treatment_batch_id: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                required
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batch_number} - {b.total_waste_weight_kg} كغ
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>رقم معرف الـ BSD *</label>
              <input
                type="number"
                required
                value={formData.bsd_id}
                onChange={(e) => setFormData({ ...formData, bsd_id: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>الوزن المحروق المعتمد (كغ) *</label>
            <input
              type="number"
              step="0.1"
              required
              value={formData.total_weight_kg}
              onChange={(e) => setFormData({ ...formData, total_weight_kg: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>وصف النفايات المتلفة *</label>
            <textarea
              required
              rows={2}
              value={formData.waste_description}
              onChange={(e) => setFormData({ ...formData, waste_description: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsIssueModalOpen(false)}
              style={{ padding: '8px 16px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              style={{ padding: '8px 20px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              إصدار الشهادة وتوليد الـ QR 🏅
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
