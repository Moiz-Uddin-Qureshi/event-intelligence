import { apiClient } from './apiClient';

export const dashboardService = {
  async getStatistics() {
    const { data } = await apiClient.get('/dashboard/statistics');
    return data;
  },

  async getCategoryStatistics() {
    const { data } = await apiClient.get('/dashboard/category-statistics');
    return data;
  },

  async getMonthlyStatistics() {
    const { data } = await apiClient.get('/dashboard/monthly-statistics');
    return data;
  },

  async getCityStatistics() {
    const { data } = await apiClient.get('/dashboard/city-statistics');
    return data;
  },

  async getLocationDensity() {
    const { data } = await apiClient.get('/dashboard/location-density');
    return data;
  },
};
