import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Map as MapIcon,
  List,
  LocateFixed,
  Navigation,
  Layers,
  Calendar,
  MapPin,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { eventService } from '../services/eventService';
import { findCityConfig } from '../constants/cities';
import { EVENT_CATEGORIES, getCategoryMeta } from '../constants/categories';
import { calculateDistanceKm, formatEventDate, formatEventTime } from '../utils/geo';
import EventClusterMap from '../components/EventClusterMap';
import EventCard from '../components/EventCard';
import EventImage from '../components/EventImage';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

const CITY_PRESETS = [
  { label: 'All Indore', lat: 22.7196, lng: 75.8577, zoom: 12 },
  { label: 'Vijay Nagar', lat: 22.7533, lng: 75.8937, zoom: 14 },
  { label: 'Rajwada', lat: 22.7177, lng: 75.8545, zoom: 14 },
  { label: 'Chappan Dukan', lat: 22.7244, lng: 75.8839, zoom: 14 },
  { label: 'Simrol / IIT Indore', lat: 22.5204, lng: 75.9207, zoom: 13 },
  { label: 'Pipliyapala', lat: 22.6819, lng: 75.8624, zoom: 14 },
  { label: 'Lal Bagh', lat: 22.6997, lng: 75.8473, zoom: 14 },
];

export default function InteractiveMapPage() {
  const { events, loading, userLocation, setUserLocation, showToast } = useEvents();

  const [searchParams] = useSearchParams();
  const [locationSearch, setLocationSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'list'
  const [clusteringEnabled, setClusteringEnabled] = useState(true);
  const [radiusKm, setRadiusKm] = useState(0); // 0 = All distances
  const [locating, setLocating] = useState(false);
  const [focusTarget, setFocusTarget] = useState(null);
  const [selectedEventId, setSelectedEventId] = useState(null);

  useEffect(() => {
    const cityParam = searchParams.get('city');
    if (cityParam) {
      const cfg = findCityConfig(cityParam);
      if (cfg) {
        setFocusTarget({ lat: cfg.latitude, lng: cfg.longitude, zoom: cfg.zoom || 12 });
      }
    }
  }, [searchParams]);

  const [nearbyEventsMap, setNearbyEventsMap] = useState(null);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Browser geolocation is not supported.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setFocusTarget({ ...coords, zoom: 12 });
        const targetRadius = radiusKm === 0 ? 25 : radiusKm;
        if (radiusKm === 0) setRadiusKm(25);
        try {
          const nearby = await eventService.fetchNearbyEvents(
            coords.lat,
            coords.lng,
            targetRadius
          );
          const distLookup = {};
          nearby.forEach((ev) => {
            distLookup[String(ev.id)] = ev.distanceKm;
          });
          setNearbyEventsMap(distLookup);
        } catch {
          setNearbyEventsMap(null);
        }
        setLocating(false);
        showToast('Current location detected. Showing nearby events!');
      },
      () => {
        setLocating(false);
        showToast('Location permission denied or unavailable. Try selecting an Indore area preset.', 'error');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const processedEvents = useMemo(() => {
    const q = locationSearch.trim().toLowerCase();

    return events
      .map((ev) => {
        const backendDist = nearbyEventsMap?.[String(ev.id)];
        const distanceKm =
          backendDist != null
            ? backendDist
            : userLocation
              ? calculateDistanceKm(
                  userLocation.lat,
                  userLocation.lng,
                  Number(ev.latitude),
                  Number(ev.longitude)
                )
              : null;
        return { ...ev, distanceKm };
      })
      .filter((ev) => {
        const matchesQuery =
          !q ||
          ev.name?.toLowerCase().includes(q) ||
          ev.city?.toLowerCase().includes(q) ||
          ev.area?.toLowerCase().includes(q) ||
          ev.venue?.toLowerCase().includes(q) ||
          ev.address?.toLowerCase().includes(q);

        const matchesCategory =
          selectedCategory === 'All' || ev.category === selectedCategory;

        const matchesRadius =
          !userLocation ||
          radiusKm === 0 ||
          (ev.distanceKm != null && ev.distanceKm <= radiusKm);

        return matchesQuery && matchesCategory && matchesRadius;
      })
      .sort((a, b) => {
        if (userLocation && a.distanceKm != null && b.distanceKm != null) {
          return a.distanceKm - b.distanceKm;
        }
        return (a.date || '').localeCompare(b.date || '');
      });
  }, [events, locationSearch, selectedCategory, userLocation, radiusKm]);

  const handleCityJump = (preset) => {
    if (preset.lat == null) {
      setFocusTarget(null);
      setLocationSearch('');
    } else {
      setFocusTarget({ lat: preset.lat, lng: preset.lng, zoom: preset.zoom });
    }
  };

  const handleSelectSidebarEvent = (ev) => {
    setSelectedEventId(ev.id);
    setFocusTarget({
      lat: Number(ev.latitude),
      lng: Number(ev.longitude),
      zoom: 14,
    });
  };

  const resetAll = () => {
    setLocationSearch('');
    setSelectedCategory('All');
    setRadiusKm(0);
    setFocusTarget(null);
    setSelectedEventId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Geospatial Explorer
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
            Interactive Event Map
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover clustered venues, inspect category markers, and locate events near you.
          </p>
        </div>

        {/* View Mode & Clustering Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setClusteringEnabled((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
              clusteringEnabled
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Clusters: {clusteringEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:border-indigo-300 text-slate-800 shadow-sm transition-all"
          >
            <LocateFixed className={`w-3.5 h-3.5 text-indigo-600 ${locating ? 'animate-spin' : ''}`} />
            {locating ? 'Detecting...' : userLocation ? 'Refresh My Location' : 'Use My Location'}
          </button>

          <div className="inline-flex bg-slate-200/70 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'map'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Map View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List View
            </button>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-soft p-4 mb-6 space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search by city, area, or location */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={locationSearch}
              onChange={(e) => setLocationSearch(e.target.value)}
              placeholder="Search by city, area, venue, or event..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          {/* Category filter */}
          <div className="md:col-span-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            >
              <option value="All">All Event Categories</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Proximity radius */}
          <div className="md:col-span-3">
            <select
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              disabled={!userLocation}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value={0}>
                {userLocation ? 'Radius: All Distances' : 'Enable Location for Radius'}
              </option>
              <option value={15}>Within 15 km</option>
              <option value={50}>Within 50 km</option>
              <option value={250}>Within 250 km</option>
              <option value={1000}>Within 1,000 km</option>
            </select>
          </div>
        </div>

        {/* Quick City Jump Chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-400 mr-1">Quick Jump:</span>
            {CITY_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleCityJump(preset)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 text-xs font-medium transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              <strong className="text-slate-900">{processedEvents.length}</strong> events plotted
            </span>
            {(locationSearch || selectedCategory !== 'All' || radiusKm > 0) && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <X className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <LoadingState message="Initializing OpenStreetMap & event markers..." />
      ) : viewMode === 'list' ? (
        processedEvents.length === 0 ? (
          <EmptyState
            title="No events in this area"
            description="No events match your location search or category filter."
            actionLabel="Reset Map Filters"
            onAction={resetAll}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {processedEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} distanceKm={ev.distanceKm} />
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Map */}
          <div className="lg:col-span-8">
            <EventClusterMap
              events={processedEvents}
              heightClass="h-[580px]"
              enableClustering={clusteringEnabled}
              userLocation={userLocation}
              radiusKm={radiusKm}
              focusTarget={focusTarget}
              selectedEventId={selectedEventId}
              onLocate={handleDetectLocation}
              locating={locating}
              autoFit={!focusTarget}
            />

            {/* Category Legend */}
            <div className="mt-3 bg-white rounded-xl border border-slate-200/80 px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              <span className="font-semibold text-slate-500">Marker Legend:</span>
              {EVENT_CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() =>
                    setSelectedCategory((prev) => (prev === cat.name ? 'All' : cat.name))
                  }
                  className={`inline-flex items-center gap-1.5 transition-opacity ${
                    selectedCategory !== 'All' && selectedCategory !== cat.name
                      ? 'opacity-40'
                      : 'opacity-100'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="font-medium text-slate-700">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Nearby / Plotted Events Sidebar */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 shadow-soft overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {userLocation ? 'Nearby Events' : 'Plotted Events'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Click an item to focus its marker on the map
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                {processedEvents.length}
              </span>
            </div>

            <div className="max-h-[545px] overflow-y-auto divide-y divide-slate-100">
              {processedEvents.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-semibold text-slate-700">No events match filters</p>
                  <button
                    onClick={resetAll}
                    className="mt-2 text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                processedEvents.map((ev) => {
                  const cat = getCategoryMeta(ev.category);
                  const isSelected = ev.id === selectedEventId;
                  return (
                    <div
                      key={ev.id}
                      onClick={() => handleSelectSidebarEvent(ev)}
                      className={`p-3.5 cursor-pointer transition-colors hover:bg-indigo-50/50 ${
                        isSelected ? 'bg-indigo-50/80 border-l-4 border-indigo-600' : ''
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                          <EventImage
                            src={ev.image}
                            alt={ev.name}
                            category={ev.category}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                              style={{ backgroundColor: cat.color }}
                            >
                              {ev.category}
                            </span>
                            {ev.distanceKm != null && (
                              <span className="text-[11px] font-semibold text-indigo-600 flex items-center gap-0.5">
                                <Navigation className="w-3 h-3" />
                                {ev.distanceKm.toFixed(1)} km
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 truncate mt-1">
                            {ev.name}
                          </h4>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            {ev.venue}, {ev.city}
                          </p>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-[11px] text-slate-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              {formatEventDate(ev.date)} • {formatEventTime(ev.time)}
                            </span>
                            <Link
                              to={`/events/${ev.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-0.5"
                            >
                              Details <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
