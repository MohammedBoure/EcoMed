import axiosClient from '../api/axiosClient';

export const clientService = {
  async getClients(params = {}) {
    const response = await axiosClient.get('/clients', { params });
    return response.data;
  },

  async getAll(params = {}) {
    return this.getClients(params);
  },

  async getClientById(clientId) {
    const response = await axiosClient.get(`/clients/${clientId}`);
    return response.data;
  },

  async createClient(clientData) {
    const response = await axiosClient.post('/clients', clientData);
    return response.data;
  },

  async create(clientData) {
    return this.createClient(clientData);
  },

  async updateClient(clientId, clientData) {
    const response = await axiosClient.put(`/clients/${clientId}`, clientData);
    return response.data;
  },

  async update(clientId, clientData) {
    return this.updateClient(clientId, clientData);
  },
};

