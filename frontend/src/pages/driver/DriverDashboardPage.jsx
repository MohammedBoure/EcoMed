/**
 * frontend/src/pages/driver/DriverDashboardPage.jsx
 * -------------------------------------------------
 * واجهة السائق اللوجستية (Field / Mobile View) لمتابعة مسار الجمع اليومي.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/common/StatusBadge';

export const DriverDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDriverData();
  }, []);

  const loadDriverData = async () => {
    setLoading(true);
    try {
      const res = await dashboardService.getDriverDashboard();
      setData(res);
    } catch (err) {
      console.error('Failed to load driver dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>جاري تحميل مسار الجمع اليومي...</div>;
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>🚚 مسار الجمع اليومي للمندوب الميداني</h2>
          <small style={{ color: '#64748b' }}>قائمة العيادات والمخابر المطلوب استلام النفايات منها اليوم</small>
        </div>
        <button
          onClick={loadDriverData}
          style={{ padding: '8px 14px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          تحديث المسار 🔄
        </button>
      </div>

      {/* Driver Stats Header */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '8px', borderRight: '4px solid #0284c7' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>المحطات والعيادات المتبقية:</span>
          <h3 style={{ margin: '4px 0 0 0', color: '#0284c7' }}>{data?.total_stops_count || 0} محطة</h3>
        </div>
        <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '8px', borderRight: '4px solid #16a34a' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>الشحنات المستلمة اليوم:</span>
          <h3 style={{ margin: '4px 0 0 0', color: '#16a34a' }}>{data?.completed_count || 0} استمارة BSD</h3>
        </div>
      </div>

      {/* Stops List */}
      <h3 style={{ color: '#0f172a', marginBottom: '1rem' }}>📍 المحطات المجدولة للجمع:</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {data?.active_stops?.length > 0 ? (
          data.active_stops.map((stop) => (
            <div
              key={stop.id}
              style={{
                background: '#ffffff',
                padding: '1.2rem',
                borderRadius: '10px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                borderRight: stop.urgency === 'CRITICAL' ? '5px solid #dc2626' : stop.urgency === 'URGENT' ? '5px solid #f59e0b' : '5px solid #0f5132',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#0f172a' }}>
                    {stop.facility_name} ({stop.client_code})
                  </h4>
                  <p style={{ margin: '2px 0', color: '#475569', fontSize: '0.9rem' }}>
                    📍 {stop.client_address} - {stop.client_city}
                  </p>
                  <p style={{ margin: '2px 0', color: '#0369a1', fontSize: '0.9rem' }}>
                    📞 هاتف المسؤول: <a href={`tel:${stop.client_phone}`}>{stop.client_phone}</a>
                  </p>
                  <div style={{ marginTop: '6px', fontSize: '0.85rem', color: '#64748b' }}>
                    الحجم التقديري: <strong>{stop.estimated_weight_kg} كغ</strong> ({stop.estimated_containers_count} حاوية)
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <StatusBadge status={stop.status} />
                  <Link
                    to={`/driver/collect?pickup_id=${stop.id}&client_id=${stop.client_id}&facility=${encodeURIComponent(stop.facility_name)}`}
                    style={{
                      background: '#0f5132',
                      color: '#ffffff',
                      padding: '8px 16px',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontWeight: 'bold',
                      fontSize: '0.9rem',
                    }}
                  >
                    تسجيل الوزن والتوقيع ✍️
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{ background: '#ffffff', padding: '2rem', textAlign: 'center', borderRadius: '10px', color: '#64748b' }}>
            🎉 رائع! تم إكمال جميع محطات الجمع المقررة لليوم.
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverDashboardPage;
