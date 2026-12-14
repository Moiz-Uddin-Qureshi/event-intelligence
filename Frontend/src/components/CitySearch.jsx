import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Search, X, Loader2 } from 'lucide-react';
import { cityService } from '../services/cityService';
import { POPULAR_CITIES, searchLocalCities } from '../constants/cities';
import CityAutocomplete from './CityAutocomplete';

export default function CitySearch({ selectedCity, onSelectCity }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState(POPULAR_CITIES);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedbackError, setFeedbackError] = useState('');

  const containerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch matching cities as user types
  useEffect(() => {
    let active = true;
    const trimmed = query.trim();

    if (!trimmed) {
      setSuggestions(POPULAR_CITIES);
      setActiveIndex(0);
      setLoading(false);
      return undefined;
    }

    // Immediate local match for instant responsiveness
    const instant = searchLocalCities(trimmed);
    setSuggestions(instant);
    setActiveIndex(0);
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const results = await cityService.searchCities(trimmed);
        if (active) {
          setSuggestions(results);
          setActiveIndex(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSelect = (city) => {
    if (!city) return;
    setFeedbackError('');
    setQuery(city.name);
    setIsOpen(false);
    onSelectCity(city);
  };

  const handleClear = () => {
    setQuery('');
    setFeedbackError('');
    setSuggestions(POPULAR_CITIES);
    setActiveIndex(0);
    setIsOpen(true);
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        suggestions.length > 0 ? (prev + 1) % suggestions.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        suggestions.length > 0 ? (prev - 1 + suggestions.length) % suggestions.length : 0
      );
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions.length > 0) {
        const chosen = suggestions[activeIndex] || suggestions[0];
        handleSelect(chosen);
      } else if (query.trim()) {
        setFeedbackError(`"${query.trim()}" was not found in our Indian city directory. Please select a city from the list.`);
        setIsOpen(true);
      }
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelect(suggestions[activeIndex] || suggestions[0]);
    } else if (query.trim()) {
      setFeedbackError(`No matching city found for "${query.trim()}". Try Indore, Delhi, Mumbai, or Jaipur.`);
      setIsOpen(true);
    } else {
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <form
        onSubmit={handleFormSubmit}
        className="bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-white/40 shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
      >
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 flex-1">
          <MapPin className="w-5 h-5 text-indigo-600 shrink-0" />
          <input
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setFeedbackError('');
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search your city or discover events near you..."
            aria-label="Search your city"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            className="w-full text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent font-medium"
          />

          {loading && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin shrink-0" />}

          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Clear city search"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-semibold shadow-sm transition-all shrink-0"
        >
          <Search className="w-4 h-4" />
          Select City
        </button>
      </form>

      {feedbackError && (
        <p className="mt-2 text-xs font-medium text-rose-200 bg-rose-950/70 backdrop-blur-sm px-3.5 py-1.5 rounded-xl inline-block">
          {feedbackError}
        </p>
      )}

      <CityAutocomplete
        isOpen={isOpen}
        suggestions={suggestions}
        loading={loading}
        query={query}
        activeIndex={activeIndex}
        onHoverIndex={setActiveIndex}
        onSelect={handleSelect}
        onReset={handleClear}
      />

      {/* Current active city indicator */}
      {selectedCity && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-200">
          <span className="opacity-80">Popular quick-pick:</span>
          {POPULAR_CITIES.slice(0, 5).map((city) => {
            const active = city.name.toLowerCase() === selectedCity.name?.toLowerCase();
            return (
              <button
                key={city.name}
                type="button"
                onClick={() => handleSelect(city)}
                className={`px-3 py-1 rounded-full font-semibold transition-all ${
                  active
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'bg-white/15 hover:bg-white/25 text-white backdrop-blur-sm'
                }`}
              >
                {city.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
