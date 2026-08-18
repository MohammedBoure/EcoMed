/**
 * frontend/src/components/layout/Sidebar.jsx
 * ------------------------------------------
 * القائمة الجانبية المخصصة بناءً على دور المستخدم النشط.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { user, isAdmin, isPlantManager, isDriver, isClient } = useAuth();

  const getLinkStyle = ({ isActive }) => ({
    display: 'block',
    padding: '10px 14px',
    borderRadius: '6px',
    marginBottom: '4px',
    textDecoration: 'none',
    color: isActive ? '#ffffff' : '#334155',
    backgroundColor: isActive ? '#0f5132' : 'transparent',
    fontWeight: isActive ? 'bold' : 'normal',
    fontSize: '0.92rem',
  });

  return (
    <aside
      style={{
        width: '240px',
        backgroundColor: '#f8fafc',
        borderLeft: '1px solid #e2e8f0',
        padding: '1.2rem 1rem',
        minHeight: 'calc(100vh - 60px)',
      }}
    >
      <div style={{ marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid #e2e8f0' }}>
        <h4 style={{ margin: '0 0 4px 0', color: '#0f172a', fontSize: '1rem' }}>
          {isAdmin ? '🛡️ لوحة التحكم الإدارية' : isDriver ? '🚚 بوابة السائق اللوجستية' : '🏥 بوابة المنشأة الصحية'}
        </h4>
        <small style={{ color: '#64748b' }}>{user?.facility_name || user?.full_name}</small>
      </div>

      <nav>
        {/* روابط الإدارة والمشرفين */}
        {(isAdmin || isPlantManager) && (
          <>
            <NavLink to="/admin/dashboard" style={getLinkStyle}>
              📊 مؤشرات الأداء (KPIs)
            </NavLink>
            <NavLink to="/admin/clients" style={getLinkStyle}>
              🏥 المنشآت والعملاء
            </NavLink>
            <NavLink to="/admin/conventions" style={getLinkStyle}>
              📜 الاتفاقيات والعقود
            </NavLink>
            <NavLink to="/admin/pickups" style={getLinkStyle}>
              📦 طلبات الجمع والمواعيد
            </NavLink>
            <NavLink to="/admin/treatment" style={getLinkStyle}>
              🔥 دفعات الحرق (+1200°C)
            </NavLink>
            <NavLink to="/admin/certificates" style={getLinkStyle}>
              🛡️ شهادات الإتلاف الرسمية
            </NavLink>
            <NavLink to="/admin/invoices" style={getLinkStyle}>
              💰 الفوترة والمدفوعات
            </NavLink>
            <NavLink to="/admin/reports" style={getLinkStyle}>
              📑 تقارير مديرية البيئة
            </NavLink>
            <NavLink to="/admin/users" style={getLinkStyle}>
              👥 المستخدمين والصلاحيات
            </NavLink>
          </>
        )}

        {/* روابط السائق الميداني */}
        {isDriver && (
          <>
            <NavLink to="/driver/dashboard" style={getLinkStyle}>
              🗺️ مسار الجمع اليومي
            </NavLink>
            <NavLink to="/driver/collect" style={getLinkStyle}>
              ✍️ تسجيل استلام ميداني (BSD)
            </NavLink>
          </>
        )}

        {/* روابط العميل / المنشأة الصحية */}
        {isClient && (
          <>
            <NavLink to="/client/portal" style={getLinkStyle}>
              🏢 نظرة عامة على المنشأة
            </NavLink>
            <NavLink to="/client/new-pickup" style={getLinkStyle}>
              ➕ طلب جمع جديد
            </NavLink>
            <NavLink to="/client/archive" style={getLinkStyle}>
              🗄️ الأرشيف الرقمي للـ BSD
            </NavLink>
            <NavLink to="/client/certificates" style={getLinkStyle}>
              🏅 شهادات الحرق المعتمدة
            </NavLink>
            <NavLink to="/client/statement" style={getLinkStyle}>
              💳 كشف الحساب والفوترة
            </NavLink>
          </>
        )}

        <hr style={{ margin: '1.2rem 0', borderColor: '#e2e8f0' }} />
        <NavLink to="/profile" style={getLinkStyle}>
          ⚙️ الملف الشخصي وكلمة المرور
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
