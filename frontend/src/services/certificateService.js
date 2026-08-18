import axiosClient from '../api/axiosClient';

export const certificateService = {
  async issueCertificate(certData) {
    const response = await axiosClient.post('/certificates', certData);
    return response.data;
  },

  async getCertificateById(certId) {
    const response = await axiosClient.get(`/certificates/${certId}`);
    return response.data;
  },

  async getClientCertificates(clientId, params = {}) {
    const response = await axiosClient.get(`/certificates/client/${clientId}`, { params });
    return response.data;
  },

  getPdfDownloadUrl(certId) {
    const baseURL = axiosClient.defaults.baseURL || 'http://127.0.0.1:8000/api/v1';
    return `${baseURL}/certificates/${certId}/pdf`;
  },
};
