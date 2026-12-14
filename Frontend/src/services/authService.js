import { apiClient, AUTH_USER_KEY, TOKEN_KEY } from './apiClient';

export const authService = {
  async login(email, password) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    if (data?.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
    }
    return data;
  },

  async register({ name, email, password, role = 'USER' }) {
    const { data } = await apiClient.post('/auth/register', { name, email, password, role });
    if (data?.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
    }
    return data;
  },

  async getProfile() {
    const { data } = await apiClient.get('/auth/profile');
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data));
    return data;
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  },
};
