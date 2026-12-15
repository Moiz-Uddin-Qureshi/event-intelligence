import { apiClient, resolveApiAssetUrl } from './apiClient';

/**
 * Normalize Spring Boot EventResponseDTO / EventMapDTO to unified frontend shape.
 */
export function normalizeEvent(ev) {
  if (!ev) return null;
  const rawTime = ev.startTime || ev.time || '10:00';
  const shortTime = typeof rawTime === 'string' ? rawTime.slice(0, 5) : '10:00';
  const price = ev.entryPrice || ev.price || 'Free';
  const resolvedImage = resolveApiAssetUrl(ev.eventImage || ev.image || '');
  return {
    ...ev,
    id: String(ev.id),
    numericId: ev.id,
    name: ev.eventName || ev.name || '',
    eventName: ev.eventName || ev.name || '',
    date: ev.eventDate || ev.date || '',
    eventDate: ev.eventDate || ev.date || '',
    time: shortTime,
    startTime: shortTime,
    endTime: typeof ev.endTime === 'string' ? ev.endTime.slice(0, 5) : ev.endTime || '',
    venue: ev.venueName || ev.venue || '',
    venueName: ev.venueName || ev.venue || '',
    image: resolvedImage,
    eventImage: resolvedImage,
    organizer: ev.organizerName || ev.organizer || '',
    organizerName: ev.organizerName || ev.organizer || '',
    attendees: ev.expectedVisitors ?? ev.attendees ?? 250,
    expectedVisitors: ev.expectedVisitors ?? ev.attendees ?? 250,
    price,
    entryPrice: price,
    city: ev.city || 'Indore',
    state: ev.state || 'Madhya Pradesh',
    country: ev.country || 'India',
    latitude: ev.latitude != null ? Number(ev.latitude) : null,
    longitude: ev.longitude != null ? Number(ev.longitude) : null,
  };
}

function toBackendRequest(input) {
  const timeFormatted = input.time && input.time.length === 5 ? input.time : '10:00';
  const endFormatted =
    input.endTime && input.endTime.length === 5 ? input.endTime : null;
  return {
    eventName: input.name || input.eventName,
    description: input.description,
    category: input.category,
    eventDate: input.date || input.eventDate,
    startTime: timeFormatted,
    endTime: endFormatted,
    venueName: input.venue || input.venueName,
    city: input.city || 'Indore',
    state: input.state || 'Madhya Pradesh',
    country: input.country || 'India',
    area: input.area || input.venue || input.venueName,
    address: input.address || `${input.venue || input.venueName}, ${input.city || 'Indore'}`,
    latitude: Number(input.latitude),
    longitude: Number(input.longitude),
    eventImage: input.image || input.eventImage || '',
    organizerName: input.organizer || input.organizerName,
    organizerEmail: input.organizerEmail || null,
    expectedVisitors: Number(input.attendees || input.expectedVisitors) || 250,
    entryPrice: input.price || input.entryPrice || 'Free',
  };
}

export const eventService = {
  async fetchEvents(filters = {}) {
    const params = {};
    if (filters.keyword) params.keyword = filters.keyword;
    if (filters.category && filters.category !== 'All') params.category = filters.category;
    if (filters.city && filters.city !== 'All') params.city = filters.city;
    if (filters.status && filters.status !== 'All') params.status = filters.status;

    const { data } = await apiClient.get('/events', { params });
    return Array.isArray(data) ? data.map(normalizeEvent) : [];
  },

  async fetchEventById(id) {
    const { data } = await apiClient.get(`/events/${id}`);
    return normalizeEvent(data);
  },

  async fetchCategories() {
    const { data } = await apiClient.get('/categories');
    return Array.isArray(data) ? data : [];
  },

  async searchEvents(keyword) {
    const { data } = await apiClient.get('/events/search', { params: { keyword } });
    return Array.isArray(data) ? data.map(normalizeEvent) : [];
  },

  async fetchByCategory(category) {
    const { data } = await apiClient.get(`/events/category/${encodeURIComponent(category)}`);
    return Array.isArray(data) ? data.map(normalizeEvent) : [];
  },

  async fetchNearbyEvents(latitude, longitude, radius = 15) {
    const { data } = await apiClient.get('/events/nearby', {
      params: { latitude, longitude, radius },
    });
    return Array.isArray(data) ? data.map(normalizeEvent) : [];
  },

  async fetchMapEvents(city = 'Indore') {
    const { data } = await apiClient.get('/events/map', { params: { city } });
    return Array.isArray(data) ? data.map(normalizeEvent) : [];
  },

  async createEvent(eventInput) {
    const { data } = await apiClient.post('/events', toBackendRequest(eventInput));
    return normalizeEvent(data);
  },

  async updateEvent(id, eventInput) {
    const { data } = await apiClient.put(`/events/${id}`, toBackendRequest(eventInput));
    return normalizeEvent(data);
  },

  async deleteEvent(id) {
    await apiClient.delete(`/events/${id}`);
    return String(id);
  },

  async uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post('/uploads/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return resolveApiAssetUrl(data?.url || '');
  },
};
