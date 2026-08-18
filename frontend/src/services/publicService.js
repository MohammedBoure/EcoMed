import axiosClient from '../api/axiosClient';

export const publicService = {
  async calculateEstimate(facilityType, monthlyKg, wasteTypes) {
    const response = await axiosClient.post('/public/calculate-estimate', {
      facility_type: facilityType,
      monthly_kg: monthlyKg,
      waste_types: wasteTypes,
    });
    return response.data;
  },

  async requestQuote(quoteData) {
    const response = await axiosClient.post('/public/request-quote', quoteData);
    return response.data;
  },

  async verifyCertificate(token) {
    const response = await axiosClient.get('/public/verify-certificate', {
      params: { token },
    });
    return response.data;
  },

  async getFacilityInfo() {
    const response = await axiosClient.get('/public/facility-info');
    return response.data;
  },
};
