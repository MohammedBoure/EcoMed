/**
 * frontend/src/components/layout/Sidebar.jsx
 * ------------------------------------------
 * القائمة الجانبية التنفيذية (New Classic Professional Sidebar)
 * بهوية حادة تماماً (Zero Border Radius)، دعم الازدواجية اللغوية، وعالية الكثافة.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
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
  Layers,
  Camera
} from 'lucide-react';

export const Sidebar = () => {
  const { user, isAdmin, isPlantManager, isDriver, isClient } = useAuth();
  const { t, isRTL } = useLanguage();

  const getLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    padding: '0.55rem 0.85rem',
    borderRadius: '0px',
    marginBottom: '2px',
    textDecoration: 'none',
    color: isActive ? '#ffffff' : '#334155',
    backgroundColor: isActive ? '#0f172a' : 'transparent',
    borderLeft: !isRTL && isActive ? '3px solid #059669' : 'none',
    borderRight: isRTL && isActive ? '3px solid #059669' : 'none',
    borderTop: '1px solid transparent',
    borderBottom: '1px solid transparent',
    fontWeight: isActive ? 700 : 500,
    fontSize: '0.84rem',
    transition: 'all 0.1s ease-in-out',
  });

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: '#ffffff',
        borderLeft: isRTL ? '1px solid #cbd5e1' : 'none',
        borderRight: !isRTL ? '1px solid #cbd5e1' : 'none',
        padding: '1.25rem 0.85rem',
        minHeight: 'calc(100vh - 65px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderRadius: '0px',
      }}
    >
      <div>
        {/* Portal Header Badge */}
        <div
          style={{
            padding: '0.75rem 0.85rem',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            border: '1px solid #334155',
            borderRadius: '0px',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '4px' }}>
            {isAdmin ? (
              <Shield size={16} color="#2dd4bf" />
            ) : isDriver ? (
              <Truck size={16} color="#38bdf8" />
            ) : (
              <Building2 size={16} color="#2dd4bf" />
            )}
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.01em' }}>
              {isAdmin ? (isRTL ? 'الإدارة المركزية' : 'Direction Centrale') : isDriver ? (isRTL ? 'اللوجستيات الميدانية' : 'Logistique Chauffeur') : (isRTL ? 'بوابة المنشأة الصحية' : 'Portail Client B2B')}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.74rem', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'monospace' }}>
            {user?.facility_name || user?.full_name || user?.username}
          </p>
        </div>

        {/* Navigation Sections */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
          {/* Admin & Plant Manager Sections */}
          {(isAdmin || isPlantManager) && (
            <>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', padding: '0.4rem 0.5rem 0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {isRTL ? 'المؤشرات والعمليات' : 'OPÉRATIONS & KPIS'}
              </div>
              <NavLink to="/admin/dashboard" style={getLinkStyle}>
                <BarChart3 size={16} color="#059669" />
                <span>{t('navDashboard', 'مؤشرات الأداء (KPIs)')}</span>
              </NavLink>
              <NavLink to="/admin/pickups" style={getLinkStyle}>
                <Truck size={16} color="#0284c7" />
                <span>{t('navPickups', 'طلبات الجمع والمسارات')}</span>
              </NavLink>
              <NavLink to="/admin/treatment" style={getLinkStyle}>
                <Flame size={16} color="#ea580c" />
                <span>{t('navTreatment', 'المحرقة والمعالجة (+1200°C)')}</span>
              </NavLink>
              <NavLink to="/admin/certificates" style={getLinkStyle}>
                <Award size={16} color="#059669" />
                <span>{t('navCertificates', 'شهادات الإتلاف الرسمية')}</span>
              </NavLink>

              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', padding: '0.75rem 0.5rem 0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {isRTL ? 'العلاقات والفوترة' : 'CONVENTIONS & FINANCES'}
              </div>
              <NavLink to="/admin/clients" style={getLinkStyle}>
                <Building2 size={16} color="#0d9488" />
                <span>{t('navClients', 'المؤسسات الصحية')}</span>
              </NavLink>
              <NavLink to="/admin/conventions" style={getLinkStyle}>
                <FileText size={16} color="#0284c7" />
                <span>{t('navConventions', 'الاتفاقيات والعقود')}</span>
              </NavLink>
              <NavLink to="/admin/invoices" style={getLinkStyle}>
                <CreditCard size={16} color="#059669" />
                <span>{t('navInvoices', 'الفوترة والمدفوعات')}</span>
              </NavLink>
              <NavLink to="/admin/reports" style={getLinkStyle}>
                <FileCheck2 size={16} color="#6366f1" />
                <span>{t('navReports', 'تقارير الامتثال الرقابي')}</span>
              </NavLink>

              {isAdmin && (
                <>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', padding: '0.75rem 0.5rem 0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {isRTL ? 'إدارة النظام' : 'SYSTÈME & SÉCURITÉ'}
                  </div>
                  <NavLink to="/admin/users" style={getLinkStyle}>
                    <Users size={16} color="#475569" />
                    <span>{t('navUsers', 'المستخدمين والصلاحيات')}</span>
                  </NavLink>
                </>
              )}
            </>
          )}

          {/* Driver Field Sections */}
          {isDriver && (
            <>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', padding: '0.4rem 0.5rem 0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {isRTL ? 'المهام الميدانية' : 'MISSIONS TERRAIN'}
              </div>
              <NavLink to="/driver/dashboard" style={getLinkStyle}>
                <MapPin size={16} color="#0284c7" />
                <span>{isRTL ? 'مسار الجمع اليومي' : 'Feuille de Route'}</span>
              </NavLink>
              <NavLink to="/driver/collect" style={getLinkStyle}>
                <PenTool size={16} color="#059669" />
                <span>{isRTL ? 'تسجيل استلام ميداني (BSD)' : 'Pesée & Signature BSD'}</span>
              </NavLink>
            </>
          )}

          {/* Client B2B Portal Sections */}
          {isClient && (
            <>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', padding: '0.4rem 0.5rem 0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {isRTL ? 'خدمات المنشأة' : 'SERVICES SANTÉ'}
              </div>
              <NavLink to="/client/portal" style={getLinkStyle}>
                <Layers size={16} color="#0f766e" />
                <span>{t('navMyPortal', 'لوحة المنشأة')}</span>
              </NavLink>
              <NavLink to="/client/new-pickup" style={getLinkStyle}>
                <PlusCircle size={16} color="#059669" />
                <span>{t('navNewPickup', 'طلب جمع جديد')}</span>
              </NavLink>
              <NavLink to="/client/archive" style={getLinkStyle}>
                <Archive size={16} color="#0284c7" />
                <span>{t('navArchive', 'أرشيف BSD الرقمي')}</span>
              </NavLink>
              <NavLink to="/client/certificates" style={getLinkStyle}>
                <Award size={16} color="#047857" />
                <span>{t('navCertificates', 'شهادات الحرق')}</span>
              </NavLink>
              <NavLink to="/client/statement" style={getLinkStyle}>
                <Receipt size={16} color="#6366f1" />
                <span>{t('navStatement', 'كشف الحساب والفوترة')}</span>
              </NavLink>
            </>
          )}

          {/* Quick Inspector Link for everyone */}
          <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', padding: '0.75rem 0.5rem 0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {isRTL ? 'أدوات التفتيش' : 'CONTRÔLE RAPIDE'}
          </div>
          <NavLink to="/verify" style={getLinkStyle}>
            <Camera size={16} color="#f59e0b" />
            <span>{t('navInspectorScan', 'ماسح التفتيش (QR)')}</span>
          </NavLink>
        </nav>
      </div>

      {/* Profile & Settings Link */}
      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.65rem' }}>
        <NavLink to="/profile" style={getLinkStyle}>
          <Settings size={16} color="#64748b" />
          <span>{t('navProfile', 'الملف الشخصي والإعدادات')}</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
