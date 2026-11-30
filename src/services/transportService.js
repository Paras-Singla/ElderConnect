import api from './api';

export const transportService = {
  getTrips: async (params = {}) => {
    const res = await api.get('/transport', { params });
    return res.data;
  },

  getTripById: async (id) => {
    const res = await api.get(`/transport/${id}`);
    return res.data;
  },

  respondTrip: async (id, action) => {
    const res = await api.patch(`/transport/${id}/respond`, { action });
    return res.data;
  },

  updateTripStatus: async (id, status) => {
    const res = await api.patch(`/transport/${id}/status`, { status });
    return res.data;
  },

  updateStopCheckIn: async (id, stopId, checkInStatus) => {
    const res = await api.patch(`/transport/${id}/stops/${stopId}`, { checkInStatus });
    return res.data;
  },
};

export default transportService;
