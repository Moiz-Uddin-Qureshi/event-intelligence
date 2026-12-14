import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  LocateFixed,
  X,
  ArrowUpDown,
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { EVENT_CATEGORIES } from '../constants/categories';
import { calculateDistanceKm, getEventStatus } from '../utils/geo';
import EventCard from '../components/EventCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';

export default function ExploreEventsPage() {
  const {
    events,
    loading,
    error,
    loadEvents,
    userLocation,
    setUserLocation,
    showToast,
    selectCity,
  } = useEvents();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All'
  );
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || 'All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date-asc');
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    const city = searchParams.get('city');
    if (q !== null) setQuery(q);
    if (cat) setSelectedCategory(cat);
    if (city) setSelectedCity(city);
  }, [searchParams]);

  const cities = useMemo(() => {
    const set = new Set(events.map((e) => e.city).filter(Boolean));
    if (selectedCity && selectedCity !== 'All') set.add(selectedCity);
    return ['All', ...Array.from(set).sort()];
  }, [events, selectedCity]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setSortBy('distance');
        setLocating(false);
        showToast('Location detected! Sorting events by proximity.');
      },
      () => {
        setLocating(false);
        showToast('Unable to retrieve location. Permission denied or unavailable.', 'error');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();

    const withDistance = events.map((ev) => ({
      ...ev,
      status: getEventStatus(ev.date),
      distanceKm: userLocation
        ? calculateDistanceKm(
            userLocation.lat,
            userLocation.lng,
            Number(ev.latitude),
            Number(ev.longitude)
          )
        : null,
    }));

    const filtered = withDistance.filter((ev) => {
      const matchesQuery =
        !q ||
        ev.name?.toLowerCase().includes(q) ||
        ev.description?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q) ||
        ev.city?.toLowerCase().includes(q) ||
        ev.area?.toLowerCase().includes(q) ||
        ev.organizer?.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'All' || ev.category === selectedCategory;

      const matchesCity =
        selectedCity === 'All' ||
        ev.city?.toLowerCase() === selectedCity.toLowerCase() ||
        ev.city?.toLowerCase().includes(selectedCity.toLowerCase());

      const matchesStatus = statusFilter === 'All' || ev.status === statusFilter;

      return matchesQuery && matchesCategory && matchesCity && matchesStatus;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'date-asc') return (a.date || '').localeCompare(b.date || '');
      if (sortBy === 'date-desc') return (b.date || '').localeCompare(a.date || '');
      if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'distance' && userLocation) {
        return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      }
      return 0;
    });

    return filtered;
  }, [events, query, selectedCategory, selectedCity, statusFilter, sortBy, userLocation]);

  const clearFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedCity('All');
    setStatusFilter('All');
    setSortBy('date-asc');
    setSearchParams({});
  };

  const hasActiveFilters =
    query || selectedCategory !== 'All' || selectedCity !== 'All' || statusFilter !== 'All';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Event Directory
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Explore Events</h1>
          <p className="text-sm text-slate-500 mt-1">
            Filter across {events.length} curated events by category, city, date, or proximity.
          </p>
        </div>

        <button
          onClick={handleDetectLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 text-sm font-semibold shadow-sm transition-all self-start md:self-auto"
        >
          <LocateFixed className={`w-4 h-4 text-indigo-600 ${locating ? 'animate-spin' : ''}`} />
          {userLocation ? 'Update My Location' : 'Find Nearby Events'}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-soft p-4 sm:p-5 mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search event name, venue, organizer..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          {/* City */}
          <div className="md:col-span-3 relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={cities.includes(selectedCity) ? selectedCity : 'All'}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCity(val);
                if (val !== 'All') {
                  selectCity(val);
                }
              }}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city === 'All' ? 'All Cities' : city}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="md:col-span-2 relative">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            >
              <option value="All">All Statuses</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2 relative">
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            >
              <option value="date-asc">Soonest First</option>
              <option value="date-desc">Latest First</option>
              <option value="name-asc">Name (A–Z)</option>
              {userLocation && <option value="distance">Nearest First</option>}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedCategory === cat.name
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Result count & clear */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{filteredEvents.length}</strong> of{' '}
            {events.length} events
          </span>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <X className="w-3.5 h-3.5" /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {error && <ErrorBanner message={error} onRetry={loadEvents} />}
      {loading ? (
        <LoadingState />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          title="No matching events"
          description="We couldn't find any events matching your current filters. Try clearing filters or searching another city."
          actionLabel="Clear All Filters"
          onAction={clearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((ev) => (
            <EventCard key={ev.id} event={ev} distanceKm={ev.distanceKm} />
          ))}
        </div>
      )}
    </div>
  );
}
