import axiosClient from '../api/axiosClient';

export const dashboardService = {
  async getExecutiveKPIs() {
    const response = await axiosClient.get('/dashboard/executive');
    return response.data;
  },

  async getDriverDashboard() {
    const response = await axiosClient.get('/dashboard/driver');
    return response.data;
  },

  async getClientPortalDashboard() {
    const response = await axiosClient.get('/dashboard/client-portal');
    return response.data;
  },
};
