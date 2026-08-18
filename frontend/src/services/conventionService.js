import axiosClient from '../api/axiosClient';

export const conventionService = {
  async getConventions(clientId = null) {
    const params = clientId ? { client_id: clientId } : {};
    const response = await axiosClient.get('/conventions', { params });
    return response.data;
  },

  async getExpiringAlerts(days = 30) {
    const response = await axiosClient.get('/conventions/expiring-alerts', {
      params: { days },
    });
    return response.data;
  },

  async getConventionById(convId) {
    const response = await axiosClient.get(`/conventions/${convId}`);
    return response.data;
  },

  async createConvention(convData) {
    const response = await axiosClient.post('/conventions', convData);
    return response.data;
  },

  async updateStatus(convId, status) {
    const response = await axiosClient.put(`/conventions/${convId}/status`, null, {
      params: { status_val: status },
    });
    return response.data;
  },
};
