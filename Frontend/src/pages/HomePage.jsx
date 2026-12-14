import React, { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Cpu,
  Music,
  Briefcase,
  Palette,
  Trophy,
  Utensils,
  Compass,
  Users,
  Calendar,
  GraduationCap,
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { EVENT_CATEGORIES } from '../constants/categories';
import { INDIAN_CITIES } from '../constants/cities';
import { getEventStatus } from '../utils/geo';
import EventCard from '../components/EventCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import CityHero from '../components/CityHero';
import PopularCities from '../components/PopularCities';
import CityLocationMap from '../components/CityLocationMap';

const ICON_COMPONENTS = {
  Cpu,
  Music,
  Briefcase,
  Palette,
  Trophy,
  Utensils,
  Compass,
  Users,
  Sparkles,
  GraduationCap,
};

export default function HomePage() {
  const {
    events,
    loading,
    selectedCity,
    selectCity,
    cityEvents,
    cityEventsLoading,
  } = useEvents();
  const [searchParams, setSearchParams] = useSearchParams();

  // Support browser back/forward navigation with ?city= parameter
  useEffect(() => {
    const cityParam = searchParams.get('city');
    if (
      cityParam &&
      selectedCity?.name &&
      cityParam.toLowerCase() !== selectedCity.name.toLowerCase()
    ) {
      selectCity(cityParam);
    }
  }, [searchParams, selectedCity?.name, selectCity]);

  const handleCitySelect = async (cityObjOrName) => {
    const cityName =
      typeof cityObjOrName === 'string' ? cityObjOrName : cityObjOrName?.name;
    if (!cityName) return;
    setSearchParams({ city: cityName });
    await selectCity(cityObjOrName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eventsByCityCount = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      if (ev.city) {
        const key = ev.city.toLowerCase();
        map[key] = (map[key] || 0) + 1;
      }
    });
    return map;
  }, [events]);

  const featuredCityEvents = useMemo(() => {
    const source = cityEvents.length > 0 ? cityEvents : [];
    const upcoming = source
      .filter((e) => getEventStatus(e.date) === 'Upcoming')
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    return (upcoming.length > 0 ? upcoming : source).slice(0, 6);
  }, [cityEvents]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    const targetEvents = cityEvents.length > 0 ? cityEvents : events;
    targetEvents.forEach((ev) => {
      counts[ev.category] = (counts[ev.category] || 0) + 1;
    });
    return counts;
  }, [cityEvents, events]);

  return (
    <div className="bg-slate-50">
      {/* Dynamic Landmark Hero Section */}
      <CityHero
        selectedCity={selectedCity}
        onSelectCity={handleCitySelect}
        cityEventCount={cityEvents.length}
        totalEventsCount={events.length}
        activeCitiesCount={INDIAN_CITIES.length}
      />

      {/* Popular Indian Cities Grid */}
      <PopularCities
        selectedCity={selectedCity}
        onSelectCity={handleCitySelect}
        eventsByCityCount={eventsByCityCount}
      />

      {/* Popular Event Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Browse by Interest
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Popular Event Categories
            </h2>
          </div>
          <Link
            to={`/explore?city=${encodeURIComponent(selectedCity?.name || 'Indore')}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {EVENT_CATEGORIES.map((cat) => {
            const Icon = ICON_COMPONENTS[cat.iconName] || Calendar;
            const count = categoryCounts[cat.name] || 0;
            return (
              <Link
                key={cat.name}
                to={`/explore?category=${encodeURIComponent(cat.name)}&city=${encodeURIComponent(
                  cityEvents.length > 0 ? selectedCity.name : 'All'
                )}`}
                className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft hover:shadow-lg hover:border-indigo-200 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: cat.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                    {count} {count === 1 ? 'event' : 'events'}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{cat.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Events for Selected City */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600">
                Curated in {selectedCity?.name || 'Indore'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Featured Events in {selectedCity?.name || 'Indore'}
              </h2>
            </div>
            <Link
              to={`/explore?city=${encodeURIComponent(selectedCity?.name || 'Indore')}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors"
            >
              Explore {selectedCity?.name || 'Indore'} Events <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading || cityEventsLoading ? (
            <LoadingState message={`Loading events in ${selectedCity?.name || 'Indore'}...`} />
          ) : featuredCityEvents.length === 0 ? (
            <EmptyState
              title={`No events seeded yet in ${selectedCity?.name}`}
              description={`Currently our demo database is seeded with 33 events in Indore. Switch to Indore to explore live events or create a new event in ${selectedCity?.name}.`}
              actionLabel="Explore Indore Events"
              onAction={() => handleCitySelect('Indore')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCityEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Dynamic City Location Map Preview */}
      <CityLocationMap
        selectedCity={selectedCity}
        cityEvents={cityEvents}
        allEvents={events}
      />
    </div>
  );
}
