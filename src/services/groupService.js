import api from './api';

export const groupService = {
  getGroups: async (params = {}) => {
    const res = await api.get('/groups', { params });
    return res.data;
  },

  getGroupById: async (id) => {
    const res = await api.get(`/groups/${id}`);
    return res.data;
  },

  createGroup: async (data) => {
    const res = await api.post('/groups', data);
    return res.data;
  },

  joinGroup: async (groupId, payload = {}) => {
    const res = await api.post(`/groups/${groupId}/join`, payload);
    return res.data;
  },

  addGuestToGroup: async (groupId, payload) => {
    const res = await api.post(`/groups/${groupId}/guest`, payload);
    return res.data;
  },

  getGroupMembers: async (groupId) => {
    const res = await api.get(`/groups/${groupId}/members`);
    return res.data;
  },

  calculateMatchScore: async (groupId, seniorId) => {
    const res = await api.post(`/groups/${groupId}/match-score`, { seniorId });
    return res.data;
  },
};

export default groupService;
