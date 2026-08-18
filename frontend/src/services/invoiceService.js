import axiosClient from '../api/axiosClient';

export const invoiceService = {
  async createInvoice(invoiceData) {
    const response = await axiosClient.post('/invoices', invoiceData);
    return response.data;
  },

  async recordPayment(paymentData) {
    const response = await axiosClient.post('/invoices/payment', paymentData);
    return response.data;
  },

  async getClientStatement(clientId) {
    const response = await axiosClient.get(`/invoices/statement/${clientId}`);
    return response.data;
  },
};
