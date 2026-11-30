import api from './api';

export const seniorService = {
  getSeniors: async (params = {}) => {
    const res = await api.get('/seniors', { params });
    return res.data;
  },

  getSeniorById: async (id) => {
    const res = await api.get(`/seniors/${id}`);
    return res.data;
  },

  createSenior: async (payload) => {
    const res = await api.post('/seniors', payload);
    return res.data;
  },

  updateSenior: async (id, updates) => {
    const res = await api.put(`/seniors/${id}`, updates);
    return res.data;
  },
};

export default seniorService;
