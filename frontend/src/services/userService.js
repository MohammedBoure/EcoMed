import axiosClient from '../api/axiosClient';

export const userService = {
  async getUsers(params = {}) {
    const response = await axiosClient.get('/users', { params });
    return response.data;
  },

  async getUserById(userId) {
    const response = await axiosClient.get(`/users/${userId}`);
    return response.data;
  },

  async createUser(userData) {
    const response = await axiosClient.post('/users', userData);
    return response.data;
  },

  async updateUser(userId, userData) {
    const response = await axiosClient.put(`/users/${userId}`, userData);
    return response.data;
  },

  async resetPassword(userId, newPassword) {
    const response = await axiosClient.post(`/users/${userId}/reset-password`, { new_password: newPassword });
    return response.data;
  },
};
