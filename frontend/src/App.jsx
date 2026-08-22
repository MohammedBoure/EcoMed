/**
 * frontend/src/App.jsx
 * --------------------
 * المكون الرئيسي للتطبيق وشجرة التوجيه الشاملة (React Router Routes)
 * مع حماية المسارات وحقن سياق المصادقة والهيكل العام.
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import HomePage from './pages/public/HomePage';
import CalculatorPage from './pages/public/CalculatorPage';
import RequestQuotePage from './pages/public/RequestQuotePage';
import VerifyCertificatePage from './pages/public/VerifyCertificatePage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import ProfilePage from './pages/auth/ProfilePage';

// Admin Pages
import ExecutiveDashboardPage from './pages/admin/ExecutiveDashboardPage';
import ClientsPage from './pages/admin/ClientsPage';
import ConventionsPage from './pages/admin/ConventionsPage';
import PickupsPage from './pages/admin/PickupsPage';
import TreatmentPage from './pages/admin/TreatmentPage';
import CertificatesPage from './pages/admin/CertificatesPage';
import InvoicesPage from './pages/admin/InvoicesPage';
import ReportsPage from './pages/admin/ReportsPage';
import UsersPage from './pages/admin/UsersPage';

// Driver Pages
import DriverDashboardPage from './pages/driver/DriverDashboardPage';
import FieldCollectionPage from './pages/driver/FieldCollectionPage';

// Client Portal Pages
import ClientPortalPage from './pages/client/ClientPortalPage';
import ClientNewPickupPage from './pages/client/ClientNewPickupPage';
import ClientArchivePage from './pages/client/ClientArchivePage';
import ClientCertificatesPage from './pages/client/ClientCertificatesPage';
import ClientStatementPage from './pages/client/ClientStatementPage';

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/request-quote" element={<RequestQuotePage />} />
            <Route path="/verify" element={<VerifyCertificatePage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Shared Authenticated Routes */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin & Plant Manager Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'PlantManager']}>
                  <ExecutiveDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/clients"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'PlantManager']}>
                  <ClientsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/conventions"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'PlantManager']}>
                  <ConventionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pickups"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'PlantManager']}>
                  <PickupsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/treatment"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'PlantManager']}>
                  <TreatmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/certificates"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'PlantManager']}>
                  <CertificatesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/invoices"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'PlantManager']}>
                  <InvoicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'PlantManager']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <UsersPage />
                </ProtectedRoute>
              }
            />

            {/* Driver Routes */}
            <Route
              path="/driver/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Driver', 'Admin']}>
                  <DriverDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver/collect"
              element={
                <ProtectedRoute allowedRoles={['Driver', 'Admin']}>
                  <FieldCollectionPage />
                </ProtectedRoute>
              }
            />

            {/* B2B Client Portal Routes */}
            <Route
              path="/client/portal"
              element={
                <ProtectedRoute allowedRoles={['ClientUser', 'Admin']}>
                  <ClientPortalPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/new-pickup"
              element={
                <ProtectedRoute allowedRoles={['ClientUser', 'Admin']}>
                  <ClientNewPickupPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/archive"
              element={
                <ProtectedRoute allowedRoles={['ClientUser', 'Admin']}>
                  <ClientArchivePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/certificates"
              element={
                <ProtectedRoute allowedRoles={['ClientUser', 'Admin']}>
                  <ClientCertificatesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/statement"
              element={
                <ProtectedRoute allowedRoles={['ClientUser', 'Admin']}>
                  <ClientStatementPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </LanguageProvider>
  </BrowserRouter>
);
}

export default App;
