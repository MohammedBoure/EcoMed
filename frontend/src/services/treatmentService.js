import axiosClient from '../api/axiosClient';

export const treatmentService = {
  async getBatches(params = {}) {
    const response = await axiosClient.get('/treatment/batches', { params });
    return response.data;
  },

  async getBatchById(batchId) {
    const response = await axiosClient.get(`/treatment/batches/${batchId}`);
    return response.data;
  },

  async startBatch(batchData) {
    const response = await axiosClient.post('/treatment/batches/start', batchData);
    return response.data;
  },

  async completeBatch(batchId, completeData) {
    const response = await axiosClient.post(`/treatment/batches/${batchId}/complete`, completeData);
    return response.data;
  },

  async logTemperature(batchId, tempData) {
    const response = await axiosClient.post(`/treatment/batches/${batchId}/log-temp`, tempData);
    return response.data;
  },
};
