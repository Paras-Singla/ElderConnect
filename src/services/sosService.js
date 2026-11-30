import api from './api';

export const sosService = {
  triggerSOS: async (payload = {}) => {
    const res = await api.post('/sos/trigger', payload);
    return res.data;
  },

  getActiveSOS: async () => {
    const res = await api.get('/sos/active');
    return res.data;
  },

  getAllSOS: async (params = {}) => {
    const res = await api.get('/sos', { params });
    return res.data;
  },

  getSOSById: async (id) => {
    const res = await api.get(`/sos/${id}`);
    return res.data;
  },

  acknowledgeSOS: async (id) => {
    const res = await api.patch(`/sos/${id}/acknowledge`);
    return res.data;
  },

  updateSOSStatus: async (id, status, notes = '') => {
    const res = await api.patch(`/sos/${id}/status`, { status, notes });
    return res.data;
  },
};

export default sosService;
