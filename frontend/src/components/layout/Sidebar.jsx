/**
 * frontend/src/components/layout/Sidebar.jsx
 * ------------------------------------------
 * القائمة الجانبية التنفيذية مع تصنيف مهني للأقسام واستخدام أيقونات فيكتور رسمية.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  BarChart3,
  Building2,
  FileText,
  Truck,
  Flame,
  Award,
  CreditCard,
  FileCheck2,
  Users,
  MapPin,
  PenTool,
  PlusCircle,
  Archive,
  Receipt,
  Settings,
  Shield,
  Layers
} from 'lucide-react';

export const Sidebar = () => {
  const { user, isAdmin, isPlantManager, isDriver, isClient } = useAuth();

  const getLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    padding: '0.6rem 0.85rem',
    borderRadius: '6px',
    marginBottom: '3px',
    textDecoration: 'none',
    color: isActive ? '#ffffff' : '#334155',
    backgroundColor: isActive ? '#0f766e' : 'transparent',
    fontWeight: isActive ? 600 : 500,
    fontSize: '0.88rem',
    transition: 'all 0.15s ease',
  });

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: '#ffffff',
        borderLeft: '1px solid #e2e8f0',
        padding: '1.25rem 1rem',
        minHeight: 'calc(100vh - 65px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        {/* Portal Header Badge */}
        <div
          style={{
            padding: '0.85rem 1rem',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '4px' }}>
            {isAdmin ? (
              <Shield size={16} color="#0f766e" />
            ) : isDriver ? (
              <Truck size={16} color="#0284c7" />
            ) : (
              <Building2 size={16} color="#0f766e" />
            )}
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
              {isAdmin ? 'الإدارة المركزية' : isDriver ? 'اللوجستيات الميدانية' : 'بوابة المنشأة'}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.facility_name || user?.full_name}
          </p>
        </div>

        {/* Navigation Sections */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          {/* Admin & Plant Manager Sections */}
          {(isAdmin || isPlantManager) && (
            <>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', padding: '0.5rem 0.5rem 0.25rem', textTransform: 'uppercase' }}>
                المؤشرات والعمليات
              </div>
              <NavLink to="/admin/dashboard" style={getLinkStyle}>
                <BarChart3 size={17} />
                <span>مؤشرات الأداء (KPIs)</span>
              </NavLink>
              <NavLink to="/admin/pickups" style={getLinkStyle}>
                <Truck size={17} />
                <span>طلبات الجمع والمسارات</span>
              </NavLink>
              <NavLink to="/admin/treatment" style={getLinkStyle}>
                <Flame size={17} />
                <span>دورات الحرق (+1200°C)</span>
              </NavLink>
              <NavLink to="/admin/certificates" style={getLinkStyle}>
                <Award size={17} />
                <span>شهادات الإتلاف الرسمية</span>
              </NavLink>

              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', padding: '0.85rem 0.5rem 0.25rem', textTransform: 'uppercase' }}>
                العلاقات والفوترة
              </div>
              <NavLink to="/admin/clients" style={getLinkStyle}>
                <Building2 size={17} />
                <span>المنشآت والعيادات</span>
              </NavLink>
              <NavLink to="/admin/conventions" style={getLinkStyle}>
                <FileText size={17} />
                <span>الاتفاقيات والعقود</span>
              </NavLink>
              <NavLink to="/admin/invoices" style={getLinkStyle}>
                <CreditCard size={17} />
                <span>الفوترة والمدفوعات</span>
              </NavLink>
              <NavLink to="/admin/reports" style={getLinkStyle}>
                <FileCheck2 size={17} />
                <span>تقارير مديرية البيئة</span>
              </NavLink>

              {isAdmin && (
                <>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', padding: '0.85rem 0.5rem 0.25rem', textTransform: 'uppercase' }}>
                    إدارة النظام
                  </div>
                  <NavLink to="/admin/users" style={getLinkStyle}>
                    <Users size={17} />
                    <span>المستخدمين والصلاحيات</span>
                  </NavLink>
                </>
              )}
            </>
          )}

          {/* Driver Field Sections */}
          {isDriver && (
            <>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', padding: '0.5rem 0.5rem 0.25rem', textTransform: 'uppercase' }}>
                المهام الميدانية
              </div>
              <NavLink to="/driver/dashboard" style={getLinkStyle}>
                <MapPin size={17} />
                <span>مسار الجمع اليومي</span>
              </NavLink>
              <NavLink to="/driver/collect" style={getLinkStyle}>
                <PenTool size={17} />
                <span>تسجيل استلام ميداني (BSD)</span>
              </NavLink>
            </>
          )}

          {/* Client B2B Portal Sections */}
          {isClient && (
            <>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', padding: '0.5rem 0.5rem 0.25rem', textTransform: 'uppercase' }}>
                خدمات المنشأة
              </div>
              <NavLink to="/client/portal" style={getLinkStyle}>
                <Layers size={17} />
                <span>نظرة عامة على المنشأة</span>
              </NavLink>
              <NavLink to="/client/new-pickup" style={getLinkStyle}>
                <PlusCircle size={17} />
                <span>طلب جمع نفايات جديد</span>
              </NavLink>
              <NavLink to="/client/archive" style={getLinkStyle}>
                <Archive size={17} />
                <span>أرشيف الـ BSD الرقمي</span>
              </NavLink>
              <NavLink to="/client/certificates" style={getLinkStyle}>
                <Award size={17} />
                <span>شهادات الحرق المعتمدة</span>
              </NavLink>
              <NavLink to="/client/statement" style={getLinkStyle}>
                <Receipt size={17} />
                <span>كشف الحساب والفوترة</span>
              </NavLink>
            </>
          )}
        </nav>
      </div>

      {/* Profile & Settings Link */}
      <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
        <NavLink to="/profile" style={getLinkStyle}>
          <Settings size={17} />
          <span>الملف الشخصي والإعدادات</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;

