/**
 * frontend/src/pages/client/ClientArchivePage.jsx
 * -----------------------------------------------
 * الأرشيف الرقمي غير المحدود لوصولات الاستلام الميدانية واستمارات التتبع (BSDs) للعميل.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { manifestService } from '../../services/manifestService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  Archive,
  Eye,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';

export const ClientArchivePage = () => {
  const { t } = useLanguage();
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
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Archive className="title-icon" />
            <span>{t('archiveTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('archiveSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadArchive} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
          </button>
        </div>
      </div>

      {/* Manifests Table Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thBsdNumber')}</th>
                <th>{t('thCollectionDate')}</th>
                <th>{t('thWasteCategory')}</th>
                <th>{t('thActualWeight')}</th>
                <th>{t('thContainers')}</th>
                <th>{t('thDriverAndVehicle')}</th>
                <th>{t('thShipmentStatus')}</th>
                <th>{t('thActions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>{t('archiveLoading')}</span>
                    </div>
                  </td>
                </tr>
              ) : manifests.length > 0 ? (
                manifests.map((m) => (
                  <tr key={m.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {m.bsd_number}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{m.collection_date}</td>
                    <td>{m.waste_type_name_ar || m.waste_type}</td>
                    <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      {m.certified_weight_kg} KG
                    </td>
                    <td>{m.containers_count} ({m.packaging_type})</td>
                    <td>{m.driver_name}</td>
                    <td>
                      <StatusBadge status={m.status || 'COLLECTED'} />
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedBSD(m)}
                        className="btn btn-secondary btn-sm"
                        style={{ borderRadius: '0px' }}
                      >
                        <Eye size={13} />
                        <span>{t('btnViewSlip')}</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('archiveNoRecords')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* BSD Details Modal */}
      {selectedBSD && (
        <Modal
          isOpen={Boolean(selectedBSD)}
          onClose={() => setSelectedBSD(null)}
          title={`${t('bsdModalTitle')}${selectedBSD.bsd_number}`}
          maxWidth="600px"
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('bsdModalDate')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 700, fontFamily: 'var(--font-latin)' }}>{selectedBSD.collection_date}</p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f0fdfa', borderRadius: '0px', border: '1px solid #ccfbf1' }}>
              <span style={{ color: '#0f766e', fontSize: '0.82rem', fontWeight: 600 }}>{t('bsdModalWeight')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 800, color: '#0f766e', fontFamily: 'var(--font-latin)' }}>
                {selectedBSD.certified_weight_kg} KG
              </p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('bsdModalWasteType')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{selectedBSD.waste_type_name_ar || selectedBSD.waste_type}</p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('bsdModalDriver')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{selectedBSD.driver_name} ({selectedBSD.vehicle_plate})</p>
            </div>

            <div style={{ gridColumn: '1 / -1', padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('bsdModalSupervisor')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 700 }}>{selectedBSD.client_supervisor_name}</p>
            </div>

            {selectedBSD.client_signature_data && (
              <div style={{ gridColumn: '1 / -1', background: '#f8fafc', padding: '1rem', borderRadius: '0px', border: '1px dashed #cbd5e1' }}>
                <span style={{ color: '#0f766e', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle2 size={14} color="#059669" />
                  <span>{t('bsdModalSignature')}</span>
                </span>
                <img
                  src={selectedBSD.client_signature_data}
                  alt="Client Signature"
                  style={{ display: 'block', maxHeight: '110px', marginTop: '8px', background: '#ffffff', padding: '8px', borderRadius: '0px', border: '1px solid #e2e8f0' }}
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
