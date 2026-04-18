import api from './api';

const authService = {
  login: async (phone, password) => {
    const res = await api.post('/accounts/login/', { phone, password });
    localStorage.setItem('access_token', res.data.tokens.access);
    localStorage.setItem('refresh_token', res.data.tokens.refresh);
    return res.data;
  },

  register: async (data) => {
    const res = await api.post('/accounts/register/', data);
    localStorage.setItem('access_token', res.data.tokens.access);
    localStorage.setItem('refresh_token', res.data.tokens.refresh);
    return res.data;
  },

  logout: async () => {
    const refresh = localStorage.getItem('refresh_token');
    try {
      await api.post('/accounts/logout/', { refresh });
    } catch (e) {
      // حتی اگه خطا داد، لوکال رو پاک کن
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  isLoggedIn: () => !!localStorage.getItem('access_token'),
};

export default authService;
