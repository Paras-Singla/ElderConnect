import api from './api';

export const bookingService = {
  createBooking: async (payload) => {
    const res = await api.post('/bookings', payload);
    return res.data;
  },

  getBookings: async (params = {}) => {
    const res = await api.get('/bookings', { params });
    return res.data;
  },

  getBookingById: async (id) => {
    const res = await api.get(`/bookings/${id}`);
    return res.data;
  },

  cancelBooking: async (id, reason) => {
    const res = await api.patch(`/bookings/${id}/cancel`, { reason });
    return res.data;
  },
};

export default bookingService;
