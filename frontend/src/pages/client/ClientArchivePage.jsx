/**
 * frontend/src/pages/client/ClientArchivePage.jsx
 * -----------------------------------------------
 * الأرشيف الرقمي غير المحدود لوصولات الاستلام الميدانية واستمارات التتبع (BSDs) للعميل.
 */

import React, { useEffect, useState } from 'react';
import { manifestService } from '../../services/manifestService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';

export const ClientArchivePage = () => {
  const { user } = useAuth();
  const [manifests, setManifests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBSD, setSelectedBSD] = useState(null);

  useEffect(() => {
    loadArchive();
  }, []);

  const loadArchive = async () => {
    setLoading(true);
    try {
      const clientId = user?.client_id || 1;
      const data = await manifestService.getClientArchive(clientId);
      setManifests(data);
    } catch (err) {
      console.error('Failed to load BSD archive:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>🗄️ الأرشيف الرقمي لاستمارات التتبع (BSDs)</h2>
          <small style={{ color: '#64748b' }}>أرشيف غير محدود لحفظ كافة وصولات الشحنات الموقعة إلكترونياً</small>
        </div>

        <button
          onClick={loadArchive}
          style={{ padding: '8px 16px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          تحديث الأرشيف 🔄
        </button>
      </div>

      {/* Manifests Table */}
      <div style={{ background: '#ffffff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px' }}>رقم استمارة BSD</th>
              <th style={{ padding: '12px' }}>تاريخ الاستلام</th>
              <th style={{ padding: '12px' }}>صنف النفايات</th>
              <th style={{ padding: '12px' }}>الوزن الفعلي (كغ)</th>
              <th style={{ padding: '12px' }}>الحاويات</th>
              <th style={{ padding: '12px' }}>المندوب والسائق</th>
              <th style={{ padding: '12px' }}>حالة الشحنة</th>
              <th style={{ padding: '12px' }}>التفاصيل</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>جاري التحميل...</td>
              </tr>
            ) : manifests.length > 0 ? (
              manifests.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{m.bsd_number}</td>
                  <td style={{ padding: '12px' }}>{m.collection_date}</td>
                  <td style={{ padding: '12px' }}>{m.waste_type_name_ar}</td>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#047857' }}>
                    {m.certified_weight_kg} KG
                  </td>
                  <td style={{ padding: '12px' }}>{m.containers_count} ({m.packaging_type})</td>
                  <td style={{ padding: '12px' }}>{m.driver_name}</td>
                  <td style={{ padding: '12px' }}>
                    <StatusBadge status={m.status || 'COLLECTED'} />
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => setSelectedBSD(m)}
                      style={{ padding: '4px 10px', background: '#e0f2fe', color: '#0369a1', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      عرض الوصل 🔍
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  لا توجد استمارات BSD مؤرشفة حتى الآن
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* BSD Details Modal */}
      {selectedBSD && (
        <Modal isOpen={Boolean(selectedBSD)} onClose={() => setSelectedBSD(null)} title={`استمارة تتبع النفايات: ${selectedBSD.bsd_number}`}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <strong>تاريخ الاستلام الميداني:</strong> <p style={{ margin: '4px 0' }}>{selectedBSD.collection_date}</p>
            </div>
            <div>
              <strong>الوزن المعتمد:</strong> <p style={{ margin: '4px 0', fontWeight: 'bold', color: '#047857' }}>{selectedBSD.certified_weight_kg} كغ</p>
            </div>
            <div>
              <strong>صنف النفايات:</strong> <p style={{ margin: '4px 0' }}>{selectedBSD.waste_type_name_ar}</p>
            </div>
            <div>
              <strong>السائق والشاحنة:</strong> <p style={{ margin: '4px 0' }}>{selectedBSD.driver_name} ({selectedBSD.vehicle_plate})</p>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <strong>اسم ممثل المنشأة الموقع:</strong> <p style={{ margin: '4px 0' }}>{selectedBSD.client_supervisor_name}</p>
            </div>
            {selectedBSD.client_signature_data && (
              <div style={{ gridColumn: 'span 2', background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                <strong>التوقيع الإلكتروني الموثق:</strong>
                <img
                  src={selectedBSD.client_signature_data}
                  alt="Client Signature"
                  style={{ display: 'block', maxHeight: '100px', marginTop: '6px' }}
                />
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ClientArchivePage;
