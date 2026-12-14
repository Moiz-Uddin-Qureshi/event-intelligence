import React from 'react';
import { MapPin, Landmark, Loader2, SearchX } from 'lucide-react';

export default function CityAutocomplete({
  isOpen,
  suggestions,
  loading,
  query,
  activeIndex,
  onSelect,
  onHoverIndex,
  onReset,
}) {
  if (!isOpen) return null;

  const isQueryEmpty = !query || !query.trim();

  return (
    <div
      role="listbox"
      aria-label="City suggestions"
      className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-[60]"
    >
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        <span>{isQueryEmpty ? 'Popular Indian Cities' : 'Matching Cities'}</span>
        {loading && (
          <span className="inline-flex items-center gap-1 text-indigo-600">
            <Loader2 className="w-3 h-3 animate-spin" /> Searching
          </span>
        )}
      </div>

      {suggestions.length === 0 && !loading ? (
        <div className="p-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-2">
            <SearchX className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            No matching city found for &ldquo;{query}&rdquo;
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try Indian cities like Indore, Delhi, Mumbai, Jaipur, Bengaluru, or Hyderabad.
          </p>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Show popular cities
            </button>
          )}
        </div>
      ) : (
        <ul className="max-h-72 overflow-y-auto divide-y divide-slate-100">
          {suggestions.map((city, idx) => {
            const isActive = idx === activeIndex;
            return (
              <li key={city.name}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => onHoverIndex(idx)}
                  onMouseDown={(e) => {
                    // mousedown fires before input blur so selection never gets lost
                    e.preventDefault();
                    onSelect(city);
                  }}
                  className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${
                    isActive ? 'bg-indigo-50/90' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : 'bg-indigo-50 text-indigo-600'
                      }`}
                    >
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {city.name}, <span className="font-medium text-slate-600">{city.state}</span>
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 truncate mt-0.5">
                        <Landmark className="w-3 h-3 text-purple-500 shrink-0" />
                        {city.landmark}
                      </p>
                    </div>
                  </div>

                  {city.eventCount > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold shrink-0">
                      {city.eventCount} events
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
