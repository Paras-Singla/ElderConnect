import api from './api';

export const adminService = {
  getDashboardStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  getPendingVerifications: async () => {
    const res = await api.get('/admin/verifications');
    return res.data;
  },

  reviewVerification: async (type, id, status, remarks = '') => {
    const res = await api.patch(`/admin/verifications/${type}/${id}`, { status, remarks });
    return res.data;
  },

  getAuditLogs: async (params = {}) => {
    const res = await api.get('/admin/audit-logs', { params });
    return res.data;
  },

  getAnalytics: async () => {
    const res = await api.get('/admin/analytics');
    return res.data;
  },
};

export default adminService;
