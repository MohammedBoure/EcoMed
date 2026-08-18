/**
 * frontend/src/pages/admin/TreatmentPage.jsx
 * ------------------------------------------
 * إدارة عمليات الحرق والمعالجة الحرارية المزدوجة (+1200°C) وسجلات الأفران والرماد.
 */

import React, { useEffect, useState } from 'react';
import { treatmentService } from '../../services/treatmentService';
import { manifestService } from '../../services/manifestService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export const TreatmentPage = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isLogTempModalOpen, setIsLogTempModalOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);

  // Start Batch Form State
  const [startData, setStartData] = useState({
    total_waste_weight_kg: 250,
    bsd_ids_input: '1, 2, 3',
    primary_temp: 850,
    secondary_temp: 1220,
    compliance_notes: 'حرق قياسي في الحجرة المزدوجة مع تشغيل الفلاتر الخزفية.',
  });

  // Log Temp Form State
  const [tempData, setTempData] = useState({
    primary_temp: 870,
    secondary_temp: 1225,
    oxygen_level: 6.5,
    smoke_pressure: 1.2,
  });

  // Complete Batch Form State
  const [completeData, setCompleteData] = useState({
    bottom_ash_weight_kg: 12.5,
    fuel_consumed_liters: 45,
    final_primary_temp: 860,
    final_secondary_temp: 1215,
    compliance_notes: 'تم تبريد الرماد وجمعه في براميل محكمة الإغلاق.',
  });

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    setLoading(true);
    try {
      const data = await treatmentService.getBatches();
      setBatches(data);
    } catch (err) {
      console.error('Failed to load treatment batches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartBatch = async (e) => {
    e.preventDefault();
    try {
      const bsdIds = startData.bsd_ids_input
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => !isNaN(n) && n > 0);

      await treatmentService.startBatch({
        total_waste_weight_kg: Number(startData.total_waste_weight_kg),
        bsd_ids: bsdIds.length > 0 ? bsdIds : [1],
        primary_temp: Number(startData.primary_temp),
        secondary_temp: Number(startData.secondary_temp),
        compliance_notes: startData.compliance_notes,
      });

      setIsStartModalOpen(false);
      loadBatches();
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل بدء دورة الحرق');
    }
  };

  const handleLogTemp = async (e) => {
    e.preventDefault();
    if (!selectedBatch) return;

    try {
      await treatmentService.logTemperature(selectedBatch.id, {
        primary_temp: Number(tempData.primary_temp),
        secondary_temp: Number(tempData.secondary_temp),
        oxygen_level: Number(tempData.oxygen_level),
        smoke_pressure: Number(tempData.smoke_pressure),
      });
      setIsLogTempModalOpen(false);
      alert('تم تسجيل درجات الحرارة للامتثال البيئي بنجاح!');
    } catch (err) {
      alert('فشل تسجيل درجات الحرارة');
    }
  };

  const handleCompleteBatch = async (e) => {
    e.preventDefault();
    if (!selectedBatch) return;

    try {
      await treatmentService.completeBatch(selectedBatch.id, {
        bottom_ash_weight_kg: Number(completeData.bottom_ash_weight_kg),
        fuel_consumed_liters: Number(completeData.fuel_consumed_liters),
        final_primary_temp: Number(completeData.final_primary_temp),
        final_secondary_temp: Number(completeData.final_secondary_temp),
        compliance_notes: completeData.compliance_notes,
      });
      setIsCompleteModalOpen(false);
      loadBatches();
    } catch (err) {
      alert('فشل إنهاء دورة الحرق');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>🔥 إدارة دورات الحرق والمعالجة الحرارية (+1200°C)</h2>
          <small style={{ color: '#64748b' }}>متابعة درجات حرارة الحجرات المزدوجة، الرماد المتخلف، والامتثال الرقابي</small>
        </div>
        <button
          onClick={() => setIsStartModalOpen(true)}
          style={{ background: '#b45309', color: '#ffffff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          🔥 تشغيل وبدء دفعة حرق جديدة
        </button>
      </div>

      {/* Treatment Batches Table */}
      <div style={{ background: '#ffffff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px' }}>رقم الدفعة</th>
              <th style={{ padding: '12px' }}>وحدة المحرقة</th>
              <th style={{ padding: '12px' }}>تاريخ وبدء التشغيل</th>
              <th style={{ padding: '12px' }}>الوزن الإجمالي المحروق</th>
              <th style={{ padding: '12px' }}>الحجرة الثانوية (+1200°C)</th>
              <th style={{ padding: '12px' }}>الرماد الناتج</th>
              <th style={{ padding: '12px' }}>الحالة</th>
              <th style={{ padding: '12px' }}>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>جاري التحميل...</td>
              </tr>
            ) : batches.length > 0 ? (
              batches.map((b) => (
                <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{b.batch_number}</td>
                  <td style={{ padding: '12px' }}>{b.incinerator_unit}</td>
                  <td style={{ padding: '12px' }}>{b.start_time}</td>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#047857' }}>
                    {b.total_waste_weight_kg} KG
                  </td>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#dc2626' }}>
                    {b.secondary_chamber_avg_temp || 1220} °C
                  </td>
                  <td style={{ padding: '12px' }}>{b.bottom_ash_weight_kg || 0} KG</td>
                  <td style={{ padding: '12px' }}>
                    <StatusBadge status={b.status} />
                  </td>
                  <td style={{ padding: '12px', display: 'flex', gap: '6px' }}>
                    {b.status === 'IN_PROGRESS' && (
                      <>
                        <button
                          onClick={() => {
                            setSelectedBatch(b);
                            setIsLogTempModalOpen(true);
                          }}
                          style={{ padding: '4px 8px', background: '#e0f2fe', color: '#0369a1', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                        >
                          🌡️ قياس الحرارة
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBatch(b);
                            setIsCompleteModalOpen(true);
                          }}
                          style={{ padding: '4px 8px', background: '#dcfce7', color: '#166534', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                        >
                          ✅ إنهاء الحرق
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  لا توجد دورات حرق مسجلة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Start Batch Modal */}
      <Modal isOpen={isStartModalOpen} onClose={() => setIsStartModalOpen(false)} title="بدء وتشغيل دورة حرق جديدة">
        <form onSubmit={handleStartBatch} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>إجمالي وزن شحنات النفايات المشحونة (كغ) *</label>
            <input
              type="number"
              required
              min="1"
              value={startData.total_waste_weight_kg}
              onChange={(e) => setStartData({ ...startData, total_waste_weight_kg: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>أرقام معرفات الـ BSD المضمنة (مفصولة بفواصل) *</label>
            <input
              type="text"
              required
              placeholder="مثال: 1, 2, 4"
              value={startData.bsd_ids_input}
              onChange={(e) => setStartData({ ...startData, bsd_ids_input: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>حرارة الغرفة الأولية (°C)</label>
              <input
                type="number"
                value={startData.primary_temp}
                onChange={(e) => setStartData({ ...startData, primary_temp: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>حرارة الغرفة الثانوية (+1200°C)</label>
              <input
                type="number"
                value={startData.secondary_temp}
                onChange={(e) => setStartData({ ...startData, secondary_temp: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsStartModalOpen(false)}
              style={{ padding: '8px 16px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              style={{ padding: '8px 20px', background: '#b45309', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              بدء دورة الحرق 🔥
            </button>
          </div>
        </form>
      </Modal>

      {/* Log Temp Modal */}
      <Modal isOpen={isLogTempModalOpen} onClose={() => setIsLogTempModalOpen(false)} title={`تسجيل درجات حرارة الدفعة ${selectedBatch?.batch_number}`}>
        <form onSubmit={handleLogTemp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>حرارة الغرفة الأولية (°C)</label>
              <input
                type="number"
                step="0.1"
                value={tempData.primary_temp}
                onChange={(e) => setTempData({ ...tempData, primary_temp: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>حرارة الغرفة الثانوية (°C)</label>
              <input
                type="number"
                step="0.1"
                value={tempData.secondary_temp}
                onChange={(e) => setTempData({ ...tempData, secondary_temp: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <button
            type="submit"
            style={{ padding: '10px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            حفظ القراءة 🌡️
          </button>
        </form>
      </Modal>

      {/* Complete Batch Modal */}
      <Modal isOpen={isCompleteModalOpen} onClose={() => setIsCompleteModalOpen(false)} title={`إنهاء وتوثيق الدفعة ${selectedBatch?.batch_number}`}>
        <form onSubmit={handleCompleteBatch} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>وزن الرماد المتخلف النهائي (كغ) *</label>
            <input
              type="number"
              step="0.1"
              required
              value={completeData.bottom_ash_weight_kg}
              onChange={(e) => setCompleteData({ ...completeData, bottom_ash_weight_kg: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>استهلاك الوقود / الغاز (لتر) *</label>
            <input
              type="number"
              step="0.1"
              required
              value={completeData.fuel_consumed_liters}
              onChange={(e) => setCompleteData({ ...completeData, fuel_consumed_liters: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <button
            type="submit"
            style={{ padding: '10px', background: '#16a34a', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            توثيق إتمام المعالجة والحرق بنجاح ✅
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default TreatmentPage;
