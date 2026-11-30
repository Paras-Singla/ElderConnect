import api from './api';

export const authService = {
  login: async (identifier, password) => {
    const res = await api.post('/auth/login', {
      identifier,
      email: identifier,
      password,
    });
    if (res.data && res.data.token) {
      localStorage.setItem('elderconnect_token', res.data.token);
    }
    if (res.data && res.data.refreshToken) {
      localStorage.setItem('elderconnect_refresh_token', res.data.refreshToken);
    }
    return res.data;
  },

  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    if (res.data && res.data.token) {
      localStorage.setItem('elderconnect_token', res.data.token);
    }
    if (res.data && res.data.refreshToken) {
      localStorage.setItem('elderconnect_refresh_token', res.data.refreshToken);
    }
    return res.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // ignore network errors on logout
    } finally {
      localStorage.removeItem('elderconnect_token');
      localStorage.removeItem('elderconnect_refresh_token');
    }
  },

  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },

  updateMe: async (data) => {
    const res = await api.put('/auth/me', data);
    return res.data;
  },

  forgotPassword: async (identifier) => {
    const res = await api.post('/auth/forgot-password', { identifier });
    return res.data;
  },

  resetPassword: async (identifier, otp, newPassword) => {
    const res = await api.post('/auth/reset-password', { identifier, otp, newPassword });
    return res.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const res = await api.post('/auth/change-password', { currentPassword, newPassword });
    if (res.data && res.data.token) {
      localStorage.setItem('elderconnect_token', res.data.token);
    }
    return res.data;
  },
};

export default authService;
