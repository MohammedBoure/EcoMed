import axiosClient from '../api/axiosClient';

export const authService = {
  async login(usernameOrEmail, password) {
    const response = await axiosClient.post('/auth/login', {
      username_or_email: usernameOrEmail,
      password,
    });
    const { access_token, refresh_token, user } = response.data;
    localStorage.setItem('ecomed_access_token', access_token);
    localStorage.setItem('ecomed_refresh_token', refresh_token);
    localStorage.setItem('ecomed_user', JSON.stringify(user));
    return response.data;
  },

  async getProfile() {
    const response = await axiosClient.get('/auth/me');
    return response.data;
  },

  async changePassword(oldPassword, newPassword) {
    const response = await axiosClient.post('/auth/change-password', {
      old_password: oldPassword,
      new_password: newPassword,
    });
    return response.data;
  },

  logout() {
    localStorage.removeItem('ecomed_access_token');
    localStorage.removeItem('ecomed_refresh_token');
    localStorage.removeItem('ecomed_user');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('ecomed_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated() {
    return Boolean(localStorage.getItem('ecomed_access_token'));
  },
};
