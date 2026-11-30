import api from './api';

export const medicationService = {
  getMedications: async (params = {}) => {
    const res = await api.get('/medications', { params });
    return res.data;
  },

  createMedication: async (payload) => {
    const res = await api.post('/medications', payload);
    return res.data;
  },

  updateMedication: async (id, payload) => {
    const res = await api.put(`/medications/${id}`, payload);
    return res.data;
  },

  deleteMedication: async (id) => {
    const res = await api.delete(`/medications/${id}`);
    return res.data;
  },

  getMedicationLogs: async (params = {}) => {
    const res = await api.get('/medications/logs', { params });
    return res.data;
  },

  markMedicationTaken: async (logId) => {
    const res = await api.patch(`/medications/logs/${logId}/taken`);
    return res.data;
  },

  getAdherenceStats: async (params = {}) => {
    const res = await api.get('/medications/adherence', { params });
    return res.data;
  },
};

export default medicationService;
