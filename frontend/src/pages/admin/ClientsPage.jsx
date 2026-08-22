/**
 * frontend/src/pages/admin/ClientsPage.jsx
 * ----------------------------------------
 * إدارة سجل المنشآت الصحية (عيادات، مخابر، صيدليات) وتزويدها بحسابات البوابة.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { clientService } from '../../services/clientService';
import { userService } from '../../services/userService';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  Building2,
  Plus,
  Search,
  KeyRound,
  Eye,
  Edit,
  RefreshCw,
  MapPin,
  Save,
  CheckCircle2,
  UserCheck
} from 'lucide-react';

export const ClientsPage = () => {
  const { t } = useLanguage();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  // Client Form State
  const [clientForm, setClientForm] = useState({
    client_code: '',
    facility_name: '',
    category: 'CLINIC',
    director_name: '',
    phone: '',
    email: '',
    address: '',
    city: 'Jijel',
    state: 'Jijel',
  });

  // Portal Account Form State
  const [accountForm, setAccountForm] = useState({
    username: '',
    password: '',
    full_name: '',
    email: '',
    phone: '',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await clientService.getAllClients();
      setClients(data);
    } catch (err) {
      console.error('Failed to load clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setSelectedClient(null);
    setClientForm({
      client_code: `CLI-ALG-${String(clients.length + 1).padStart(2, '0')}`,
      facility_name: '',
      category: 'CLINIC',
      director_name: '',
      phone: '',
      email: '',
      address: '',
      city: 'Jijel',
      state: 'Jijel',
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (c) => {
    setSelectedClient(c);
    setClientForm({
      client_code: c.client_code,
      facility_name: c.facility_name,
      category: c.category,
      director_name: c.director_name,
      phone: c.phone,
      email: c.email || '',
      address: c.address,
      city: c.city,
      state: c.state,
    });
    setIsFormModalOpen(true);
  };

  const handleOpenAccount = (c) => {
    setSelectedClient(c);
    const cleanUsername = c.client_code.toLowerCase().replace('-', '_');
    setAccountForm({
      username: cleanUsername,
      password: '',
      full_name: c.director_name || c.facility_name,
      email: c.email || '',
      phone: c.phone || '',
    });
    setIsAccountModalOpen(true);
  };

  const handleSaveClient = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (selectedClient) {
        await clientService.updateClient(selectedClient.id, clientForm);
      } else {
        await clientService.createClient(clientForm);
      }
      setIsFormModalOpen(false);
      loadClients();
    } catch (err) {
      alert(err.response?.data?.detail || t('clientModalFailAlert'));
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePortalAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userService.createUser({
        ...accountForm,
        role: 'ClientUser',
        client_id: selectedClient.id,
      });
      alert(t('clientModalSuccessAlert'));
      setIsAccountModalOpen(false);
    } catch (err) {
      alert(err.response?.data?.detail || t('clientModalFailAlert'));
    } finally {
      setSaving(false);
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.facility_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.client_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.director_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Building2 className="title-icon" />
            <span>{t('clientsTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('clientsSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadClients} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
          </button>
          <button onClick={handleOpenAdd} className="btn btn-primary" style={{ borderRadius: '0px' }}>
            <Plus size={16} />
            <span>{t('btnAddNewFacility')}</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="search-bar" style={{ borderRadius: '0px' }}>
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder={t('clientsSearchPlaceholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
          style={{ borderRadius: '0px' }}
        />
      </div>

      {/* Clients Table Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thClientCode')}</th>
                <th>{t('thFacilityName')}</th>
                <th>{t('thCategory')}</th>
                <th>{t('thResponsible')}</th>
                <th>{t('thPhone')}</th>
                <th>{t('thStateCity')}</th>
                <th>{t('thStatus')}</th>
                <th>{t('thActionsPortal')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>{t('clientsLoading')}</span>
                    </div>
                  </td>
                </tr>
              ) : filteredClients.length > 0 ? (
                filteredClients.map((c) => (
                  <tr key={c.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {c.client_code}
                    </td>
                    <td>
                      <strong>{c.facility_name}</strong>
                    </td>
                    <td>
                      <span className="badge badge-neutral" style={{ borderRadius: '0px' }}>{c.category}</span>
                    </td>
                    <td>{c.director_name}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{c.phone}</td>
                    <td>{c.city}</td>
                    <td>
                      <StatusBadge status={c.is_active ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          onClick={() => handleOpenAccount(c)}
                          className="btn btn-secondary btn-sm"
                          title={t('btnCreatePortalAccount')}
                          style={{ borderRadius: '0px', color: '#0f766e' }}
                        >
                          <KeyRound size={13} />
                          <span>{t('btnCreatePortalAccount')}</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedClient(c);
                            setIsViewModalOpen(true);
                          }}
                          className="btn btn-secondary btn-sm"
                          title={t('btnViewDetails')}
                          style={{ borderRadius: '0px' }}
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(c)}
                          className="btn btn-secondary btn-sm"
                          title={t('btnEdit')}
                          style={{ borderRadius: '0px' }}
                        >
                          <Edit size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('clientsNoMatches')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Client Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedClient ? `${t('clientModalEditTitle')}${selectedClient.facility_name}` : t('clientModalAddTitle')}
        maxWidth="680px"
      >
        <form onSubmit={handleSaveClient} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('thClientCode')}</label>
              <input
                type="text"
                required
                value={clientForm.client_code}
                onChange={(e) => setClientForm({ ...clientForm, client_code: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('thCategory')}</label>
              <select
                value={clientForm.category}
                onChange={(e) => setClientForm({ ...clientForm, category: e.target.value })}
                className="form-select"
                style={{ borderRadius: '0px' }}
              >
                <option value="CLINIC">{t('facilityClinic')}</option>
                <option value="LABORATORY">{t('facilityLaboratory')}</option>
                <option value="PHARMACY">{t('facilityPharmacy')}</option>
                <option value="HOSPITAL">{t('facilityHospital')}</option>
                <option value="DENTAL_OFFICE">{t('facilityDental')}</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">{t('thFacilityName')}</label>
            <input
              type="text"
              required
              placeholder="Ex: Clinique Médico-Chirurgicale El-Djazair"
              value={clientForm.facility_name}
              onChange={(e) => setClientForm({ ...clientForm, facility_name: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('thResponsible')}</label>
              <input
                type="text"
                required
                placeholder="Dr. Karim Belkacem"
                value={clientForm.director_name}
                onChange={(e) => setClientForm({ ...clientForm, director_name: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('thPhone')}</label>
              <input
                type="tel"
                required
                placeholder="0550 12 34 56"
                value={clientForm.phone}
                onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">{t('quoteEmail')}</label>
              <input
                type="email"
                placeholder="contact@clinique.dz"
                value={clientForm.email}
                onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('thStateCity')}</label>
              <input
                type="text"
                required
                value={clientForm.city}
                onChange={(e) => setClientForm({ ...clientForm, city: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">{t('clientModalAddress')}</label>
            <input
              type="text"
              required
              placeholder="04 Rue de la Liberté, Centre-Ville"
              value={clientForm.address}
              onChange={(e) => setClientForm({ ...clientForm, address: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="btn btn-secondary"
              style={{ borderRadius: '0px' }}
            >
              {t('btnCancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ borderRadius: '0px' }}
            >
              <Save size={16} />
              <span>{saving ? t('profileSaving') : t('btnSaveAndRegister')}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Portal Account Modal */}
      <Modal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        title={`${t('clientAccountModalTitle')}${selectedClient?.facility_name}`}
        maxWidth="520px"
      >
        <form onSubmit={handleCreatePortalAccount} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ padding: '0.75rem', background: '#f0fdfa', borderRadius: '0px', border: '1px solid #ccfbf1', fontSize: '0.85rem' }}>
            <strong style={{ color: '#0f766e' }}>{t('clientAccountBeneficiary')}</strong> {selectedClient?.facility_name} ({selectedClient?.client_code})
          </div>

          <div className="form-group">
            <label className="form-label required">{t('clientAccountUsername')}</label>
            <input
              type="text"
              required
              value={accountForm.username}
              onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label required">{t('clientAccountPassword')}</label>
            <input
              type="password"
              required
              minLength={6}
              placeholder={t('clientAccountPasswordPlaceholder')}
              value={accountForm.password}
              onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label required">{t('clientAccountSupervisor')}</label>
            <input
              type="text"
              required
              value={accountForm.full_name}
              onChange={(e) => setAccountForm({ ...accountForm, full_name: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsAccountModalOpen(false)}
              className="btn btn-secondary"
              style={{ borderRadius: '0px' }}
            >
              {t('btnCancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ borderRadius: '0px' }}
            >
              <UserCheck size={16} />
              <span>{saving ? t('clientAccountCreating') : t('clientAccountCreateBtn')}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      {selectedClient && isViewModalOpen && (
        <Modal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          title={`${t('clientDetailsModalTitle')}${selectedClient.facility_name}`}
          maxWidth="560px"
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('clientDetailsCode')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 800, fontFamily: 'var(--font-latin)' }}>{selectedClient.client_code}</p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('clientDetailsActivity')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{selectedClient.category}</p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('clientDetailsDoctor')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 700 }}>{selectedClient.director_name}</p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('clientDetailsPhone')}</span>
              <p style={{ margin: '4px 0 0', fontWeight: 700, fontFamily: 'var(--font-latin)' }}>{selectedClient.phone}</p>
            </div>

            <div style={{ gridColumn: '1 / -1', padding: '0.85rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('clientDetailsLocation')}</span>
              <p style={{ margin: '4px 0 0', color: '#0f172a' }}>{selectedClient.address} - {selectedClient.city} ({selectedClient.state})</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ClientsPage;
