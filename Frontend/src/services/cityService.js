import axios from 'axios';
import { apiClient } from './apiClient';
import { normalizeEvent } from './eventService';
import { findCityConfig, INDIAN_CITIES, searchLocalCities } from '../constants/cities';

const WIKI_IMAGE_CACHE = new Map();

export const cityService = {
  async searchCities(keyword) {
    try {
      const { data } = await apiClient.get('/cities/search', {
        params: { keyword: keyword || '' },
      });
      if (Array.isArray(data) && data.length > 0) {
        return data.map((c) => {
          const local = findCityConfig(c.name);
          return { ...(local || {}), ...c };
        });
      }
      return searchLocalCities(keyword);
    } catch {
      return searchLocalCities(keyword);
    }
  },

  async getCityInfo(cityName) {
    const local = findCityConfig(cityName);
    try {
      const { data } = await apiClient.get(`/cities/${encodeURIComponent(cityName)}`);
      return { ...(local || {}), ...data };
    } catch {
      if (local) return local;
      return {
        name: cityName,
        state: 'India',
        country: 'India',
        landmark: `${cityName} Cityscape`,
        heading: `Discover What's Happening in ${cityName}`,
        description: `Explore technology events, cultural festivals, exhibitions and exciting experiences across ${cityName}.`,
        latitude: 22.7196,
        longitude: 75.8577,
        zoom: 11,
        imageUrl: '',
        popular: false,
        eventCount: 0,
      };
    }
  },

  async getEventsByCity(cityName) {
    const { data } = await apiClient.get(`/events/city/${encodeURIComponent(cityName)}`);
    return Array.isArray(data) ? data.map(normalizeEvent) : [];
  },

  /**
   * Fetch an authentic city/landmark image from Wikipedia REST summary API
   * when a city is not in the local static configuration.
   */
  async resolveCityLandmarkImage(cityName) {
    const key = String(cityName || '').trim().toLowerCase();
    if (!key) return null;

    const local = findCityConfig(key);
    if (local?.imageUrl) return local.imageUrl;

    if (WIKI_IMAGE_CACHE.has(key)) {
      return WIKI_IMAGE_CACHE.get(key);
    }

    try {
      const formatted = cityName.trim().replace(/\s+/g, '_');
      const { data } = await axios.get(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(formatted)}`,
        { timeout: 6000 }
      );
      const url = data?.originalimage?.source || data?.thumbnail?.source || null;
      if (url) WIKI_IMAGE_CACHE.set(key, url);
      return url;
    } catch {
      return null;
    }
  },

  getAllLocalCities() {
    return INDIAN_CITIES;
  },
};
