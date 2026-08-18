import axiosClient from '../api/axiosClient';

export const reportService = {
  async getEnvironmentalReport(startDate, endDate) {
    const response = await axiosClient.get('/reports/environmental', {
      params: {
        start_date: startDate,
        end_date: endDate,
      },
    });
    return response.data;
  },
};
