/**
 * frontend/src/pages/admin/TreatmentPage.jsx
 * ------------------------------------------
 * إدارة عمليات الحرق والمعالجة الحرارية المزدوجة (+1200°C) وسجلات الأفران والرماد.
 */

import React, { useEffect, useState } from 'react';
import { treatmentService } from '../../services/treatmentService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Flame,
  Thermometer,
  CheckCircle2,
  Plus,
  RefreshCw,
  Scale,
  Activity,
  Save,
  Clock,
  Gauge
} from 'lucide-react';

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
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Flame className="title-icon" style={{ color: '#ea580c' }} />
            <span>دورات الحرق والمعالجة الحرارية (+1200°C)</span>
          </h1>
          <p className="page-subtitle">
            سجلات التشغيل، الرقابة الحرارية الدائمة للحجرات المزدوجة، وتوثيق نواتج الرماد
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => setIsStartModalOpen(true)} className="btn btn-accent">
            <Flame size={16} />
            <span>بدء دورة حرق جديدة</span>
          </button>
        </div>
      </div>

      {/* Treatment Batches Table Card */}
      <div className="card">
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم الدفعة</th>
                <th>وحدة المحرقة</th>
                <th>تاريخ وبدء التشغيل</th>
                <th>الوزن المعالج</th>
                <th>الحجرة الثانوية (+1200°C)</th>
                <th>الرماد المتخلف</th>
                <th>الحالة</th>
                <th>إجراءات الرقابة</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>جاري تحميل سجلات دورات الحرق...</span>
                    </div>
                  </td>
                </tr>
              ) : batches.length > 0 ? (
                batches.map((b) => (
                  <tr key={b.id}>
                    <td className="cell-code">{b.batch_number}</td>
                    <td className="cell-primary">{b.incinerator_unit}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{b.start_time}</td>
                    <td style={{ fontWeight: 700, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      {b.total_waste_weight_kg} KG
                    </td>
                    <td>
                      <span className="badge badge-fire">
                        <Thermometer size={12} />
                        <span>{b.secondary_chamber_avg_temp || 1220} °C</span>
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{b.bottom_ash_weight_kg || 0} KG</td>
                    <td>
                      <StatusBadge status={b.status} />
                    </td>
                    <td>
                      {b.status === 'IN_PROGRESS' && (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => {
                              setSelectedBatch(b);
                              setIsLogTempModalOpen(true);
                            }}
                            className="btn btn-secondary btn-sm"
                            title="تسجيل قراءة حرارية"
                          >
                            <Thermometer size={13} />
                            <span>حرارة</span>
                          </button>
                          <button
                            onClick={() => {
                              setSelectedBatch(b);
                              setIsCompleteModalOpen(true);
                            }}
                            className="btn btn-success btn-sm"
                            title="إنهاء وتوثيق الدفعة"
                          >
                            <CheckCircle2 size={13} />
                            <span>إنهاء</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا توجد دورات حرق مسجلة حالياً
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Start Batch Modal */}
      <Modal
        isOpen={isStartModalOpen}
        onClose={() => setIsStartModalOpen(false)}
        title="بدء وتشغيل دورة حرق جديدة (+1200°C)"
        maxWidth="600px"
      >
        <form onSubmit={handleStartBatch} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">إجمالي وزن الشحنات المشحونة بالفرن (كغ)</label>
            <input
              type="number"
              required
              min="1"
              value={startData.total_waste_weight_kg}
              onChange={(e) => setStartData({ ...startData, total_waste_weight_kg: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">أرقام معرفات الـ BSD المضمنة بالدفعة (مفصولة بفواصل)</label>
            <input
              type="text"
              required
              placeholder="مثال: 1, 2, 4"
              value={startData.bsd_ids_input}
              onChange={(e) => setStartData({ ...startData, bsd_ids_input: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">حرارة الغرفة الأولية (°C)</label>
              <input
                type="number"
                value={startData.primary_temp}
                onChange={(e) => setStartData({ ...startData, primary_temp: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label required">حرارة الغرفة الثانوية (+1200°C)</label>
              <input
                type="number"
                value={startData.secondary_temp}
                onChange={(e) => setStartData({ ...startData, secondary_temp: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">ملاحظات الامتثال البيئي ومعالجة الانبعاثات</label>
            <textarea
              rows="2"
              value={startData.compliance_notes}
              onChange={(e) => setStartData({ ...startData, compliance_notes: e.target.value })}
              className="form-input"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsStartModalOpen(false)}
              className="btn btn-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn btn-accent"
            >
              <Flame size={16} />
              <span>بدء تشغيل دورة الحرق</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Log Temp Modal */}
      <Modal
        isOpen={isLogTempModalOpen}
        onClose={() => setIsLogTempModalOpen(false)}
        title={`تسجيل الرقابة الحرارية للدفعة: ${selectedBatch?.batch_number}`}
        maxWidth="500px"
      >
        <form onSubmit={handleLogTemp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">حرارة الغرفة الأولية (°C)</label>
              <input
                type="number"
                step="0.1"
                value={tempData.primary_temp}
                onChange={(e) => setTempData({ ...tempData, primary_temp: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label required">حرارة الغرفة الثانوية (°C)</label>
              <input
                type="number"
                step="0.1"
                value={tempData.secondary_temp}
                onChange={(e) => setTempData({ ...tempData, secondary_temp: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">نسبة الأكسجين O2 (%)</label>
              <input
                type="number"
                step="0.1"
                value={tempData.oxygen_level}
                onChange={(e) => setTempData({ ...tempData, oxygen_level: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">ضغط السحب (mbar)</label>
              <input
                type="number"
                step="0.1"
                value={tempData.smoke_pressure}
                onChange={(e) => setTempData({ ...tempData, smoke_pressure: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            <Save size={16} />
            <span>حفظ قراءات الرقابة البيئية</span>
          </button>
        </form>
      </Modal>

      {/* Complete Batch Modal */}
      <Modal
        isOpen={isCompleteModalOpen}
        onClose={() => setIsCompleteModalOpen(false)}
        title={`توثيق إنهاء دورة الحرق: ${selectedBatch?.batch_number}`}
        maxWidth="500px"
      >
        <form onSubmit={handleCompleteBatch} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">وزن الرماد المتخلف النهائي (كغ)</label>
            <input
              type="number"
              step="0.1"
              required
              value={completeData.bottom_ash_weight_kg}
              onChange={(e) => setCompleteData({ ...completeData, bottom_ash_weight_kg: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">استهلاك الوقود / الغاز (لتر)</label>
            <input
              type="number"
              step="0.1"
              required
              value={completeData.fuel_consumed_liters}
              onChange={(e) => setCompleteData({ ...completeData, fuel_consumed_liters: e.target.value })}
              className="form-input"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            <CheckCircle2 size={16} />
            <span>توثيق إتمام المعالجة والحرق رسمياً</span>
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default TreatmentPage;
