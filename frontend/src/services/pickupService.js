import axiosClient from '../api/axiosClient';

export const pickupService = {
  async getPickups(params = {}) {
    const response = await axiosClient.get('/pickups', { params });
    return response.data;
  },

  async getPickupById(requestId) {
    const response = await axiosClient.get(`/pickups/${requestId}`);
    return response.data;
  },

  async createPickup(pickupData) {
    const response = await axiosClient.post('/pickups', pickupData);
    return response.data;
  },

  async assignDriver(requestId, driverId, vehicleId, scheduledDate = null) {
    const response = await axiosClient.post(`/pickups/${requestId}/assign`, {
      driver_id: driverId,
      vehicle_id: vehicleId,
      scheduled_date: scheduledDate,
    });
    return response.data;
  },

  async updateStatus(requestId, status, actualWeightKg = null) {
    const response = await axiosClient.put(`/pickups/${requestId}/status`, {
      status,
      actual_weight_kg: actualWeightKg,
    });
    return response.data;
  },
};
