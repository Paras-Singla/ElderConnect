import api from './api';

export const paymentService = {
  createPayment: async (payload) => {
    const res = await api.post('/payments', payload);
    return res.data;
  },

  getPayments: async (params = {}) => {
    const res = await api.get('/payments', { params });
    return res.data;
  },

  getPaymentById: async (id) => {
    const res = await api.get(`/payments/${id}`);
    return res.data;
  },

  processRefund: async (id, reason) => {
    const res = await api.post(`/payments/${id}/refund`, { reason });
    return res.data;
  },

  getReceipt: async (id) => {
    const res = await api.get(`/payments/${id}/receipt`);
    return res.data;
  },
};

export default paymentService;
