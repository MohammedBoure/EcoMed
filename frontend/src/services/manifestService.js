import axiosClient from '../api/axiosClient';

export const manifestService = {
  async recordFieldPickup(manifestData) {
    const response = await axiosClient.post('/manifests', manifestData);
    return response.data;
  },

  async getManifestById(bsdId) {
    const response = await axiosClient.get(`/manifests/${bsdId}`);
    return response.data;
  },

  async getClientArchive(clientId, params = {}) {
    const response = await axiosClient.get(`/manifests/archive/client/${clientId}`, {
      params,
    });
    return response.data;
  },
};
