import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { eventService, normalizeEvent } from '../services/eventService';
import { authService } from '../services/authService';
import { cityService } from '../services/cityService';
import { DEFAULT_CITY, findCityConfig } from '../constants/cities';
import {
  API_BASE_URL,
  AUTH_USER_KEY,
  extractApiErrorMessage,
  TOKEN_KEY,
} from '../services/apiClient';

const EventContext = createContext(null);
const SELECTED_CITY_KEY = 'event_intelligence_selected_city_v1';

export function EventProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [eventsVersion, setEventsVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  const [selectedCity, setSelectedCity] = useState(() => {
    try {
      const saved = localStorage.getItem(SELECTED_CITY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.name) return findCityConfig(parsed.name) || parsed;
      }
    } catch {
      // ignore invalid stored city
    }
    return DEFAULT_CITY;
  });

  const [cityEvents, setCityEvents] = useState([]);
  const [cityEventsLoading, setCityEventsLoading] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      const token = localStorage.getItem(TOKEN_KEY);
      return saved && token ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Validate persisted JWT session against /api/auth/profile on startup
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return undefined;

    let active = true;
    authService
      .getProfile()
      .then((profile) => {
        if (active && profile) setUser(profile);
      })
      .catch(() => {
        if (active) {
          authService.logout();
          setUser(null);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Listen for global 401 session expiration events from apiClient
  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      showToast('Your session has expired. Please sign in again.', 'info');
    };
    window.addEventListener('eventpulse:auth-expired', handleExpired);
    return () => window.removeEventListener('eventpulse:auth-expired', handleExpired);
  }, [showToast]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await eventService.fetchEvents();
      setEvents(data);
      setEventsVersion((v) => v + 1);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load events from backend API.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  // Subscribe to real-time SSE event updates from Spring Boot
  useEffect(() => {
    if (typeof EventSource === 'undefined') return undefined;
    const streamUrl = `${API_BASE_URL.replace(/\/$/, '')}/events/stream`;
    const source = new EventSource(streamUrl);

    const onCreatedOrUpdated = (e) => {
      try {
        const parsed = normalizeEvent(JSON.parse(e.data));
        if (!parsed?.id) return;
        setEvents((prev) => {
          const exists = prev.some((item) => String(item.id) === String(parsed.id));
          return exists
            ? prev.map((item) => (String(item.id) === String(parsed.id) ? parsed : item))
            : [parsed, ...prev];
        });
        setEventsVersion((v) => v + 1);
      } catch {
        // ignore malformed SSE payload
      }
    };

    const onDeleted = (e) => {
      try {
        const payload = JSON.parse(e.data);
        const deletedId = String(payload?.deletedId ?? '');
        if (!deletedId) return;
        setEvents((prev) => prev.filter((item) => String(item.id) !== deletedId));
        setEventsVersion((v) => v + 1);
      } catch {
        // ignore malformed SSE payload
      }
    };

    source.addEventListener('event-created', onCreatedOrUpdated);
    source.addEventListener('event-updated', onCreatedOrUpdated);
    source.addEventListener('event-deleted', onDeleted);

    return () => {
      source.close();
    };
  }, []);

  const loadEventsForCity = useCallback(async (cityName) => {
    if (!cityName) return;
    setCityEventsLoading(true);
    try {
      const data = await cityService.getEventsByCity(cityName);
      setCityEvents(data);
    } catch {
      setCityEvents([]);
    } finally {
      setCityEventsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCity?.name) {
      loadEventsForCity(selectedCity.name);
    }
  }, [selectedCity?.name, eventsVersion, loadEventsForCity]);

  const selectCity = useCallback(async (cityInput) => {
    const cityName = typeof cityInput === 'string' ? cityInput : cityInput?.name;
    if (!cityName) return null;

    const baseObj =
      (typeof cityInput === 'object' && cityInput) ||
      findCityConfig(cityName) || {
        name: cityName,
        state: 'India',
        country: 'India',
        landmark: `${cityName} Landmark`,
        heading: `Discover What's Happening in ${cityName}`,
        description: `Explore technology events, cultural festivals, exhibitions and exciting experiences across ${cityName}.`,
        latitude: 22.7196,
        longitude: 75.8577,
        zoom: 11,
        imageUrl: '',
      };

    setSelectedCity(baseObj);
    try {
      localStorage.setItem(SELECTED_CITY_KEY, JSON.stringify(baseObj));
    } catch {
      // ignore quota errors
    }

    try {
      const enriched = await cityService.getCityInfo(cityName);
      if (!enriched.imageUrl) {
        const wikiImg = await cityService.resolveCityLandmarkImage(cityName);
        if (wikiImg) enriched.imageUrl = wikiImg;
      }
      setSelectedCity(enriched);
      localStorage.setItem(SELECTED_CITY_KEY, JSON.stringify(enriched));
      return enriched;
    } catch {
      return baseObj;
    }
  }, []);

  const addEvent = useCallback(
    async (payload) => {
      try {
        const created = await eventService.createEvent(payload);
        setEvents((prev) => {
          const exists = prev.some((e) => String(e.id) === String(created.id));
          return exists ? prev : [created, ...prev];
        });
        setEventsVersion((v) => v + 1);
        showToast(`"${created.name}" created successfully.`);
        return created;
      } catch (err) {
        const msg = extractApiErrorMessage(err, 'Failed to create event.');
        showToast(msg, 'error');
        throw new Error(msg);
      }
    },
    [showToast]
  );

  const editEvent = useCallback(
    async (id, payload) => {
      try {
        const updated = await eventService.updateEvent(id, payload);
        setEvents((prev) => prev.map((e) => (String(e.id) === String(id) ? updated : e)));
        setEventsVersion((v) => v + 1);
        showToast(`"${updated.name}" updated successfully.`);
        return updated;
      } catch (err) {
        const msg = extractApiErrorMessage(err, 'Failed to update event.');
        showToast(msg, 'error');
        throw new Error(msg);
      }
    },
    [showToast]
  );

  const removeEvent = useCallback(
    async (id) => {
      const target = events.find((e) => String(e.id) === String(id));
      try {
        await eventService.deleteEvent(id);
        setEvents((prev) => prev.filter((e) => String(e.id) !== String(id)));
        setEventsVersion((v) => v + 1);
        showToast(`"${target?.name || 'Event'}" deleted.`, 'info');
      } catch (err) {
        const msg = extractApiErrorMessage(err, 'Failed to delete event.');
        showToast(msg, 'error');
        throw new Error(msg);
      }
    },
    [events, showToast]
  );

  const refreshEvents = useCallback(async () => {
    await loadEvents();
    showToast('Refreshed events from Spring Boot backend.');
  }, [loadEvents, showToast]);

  const loginWithBackend = useCallback(
    async (email, password) => {
      const data = await authService.login(email, password);
      setUser(data.user);
      showToast(`Welcome back, ${data.user.name} (${data.user.role})!`);
      return data.user;
    },
    [showToast]
  );

  const registerWithBackend = useCallback(
    async (payload) => {
      const data = await authService.register(payload);
      setUser(data.user);
      showToast(`Account created for ${data.user.name}!`);
      return data.user;
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    authService.logout();
    setUser(null);
    showToast('Signed out successfully.', 'info');
  }, [showToast]);

  return (
    <EventContext.Provider
      value={{
        events,
        eventsVersion,
        loading,
        error,
        toast,
        setToast,
        showToast,
        loadEvents,
        selectedCity,
        selectCity,
        cityEvents,
        cityEventsLoading,
        addEvent,
        editEvent,
        removeEvent,
        refreshEvents,
        resetDemoEvents: refreshEvents,
        userLocation,
        setUserLocation,
        user,
        loginWithBackend,
        registerWithBackend,
        logoutUser,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export function useEvents() {
  const ctx = useContext(EventContext);
  if (!ctx) {
    throw new Error('useEvents must be used inside EventProvider');
  }
  return ctx;
}
