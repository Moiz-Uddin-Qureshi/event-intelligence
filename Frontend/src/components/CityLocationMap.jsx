import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import EventClusterMap from './EventClusterMap';

export default function CityLocationMap({
  selectedCity,
  cityEvents = [],
  allEvents = [],
}) {
  const cityName = selectedCity?.name || 'Indore';
  const focusTarget = useMemo(() => {
    if (selectedCity?.latitude == null || selectedCity?.longitude == null) return null;
    return {
      lat: Number(selectedCity.latitude),
      lng: Number(selectedCity.longitude),
      zoom: selectedCity.zoom || 12,
    };
  }, [selectedCity]);

  const mapEvents = cityEvents.length > 0 ? cityEvents : allEvents;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-soft p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Live City Geo-Map
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Interactive Map — {cityName}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {cityEvents.length > 0
                ? `Showing ${cityEvents.length} plotted events in ${cityName}, ${selectedCity?.state || 'India'}. Click any cluster or marker to inspect venue details.`
                : `Centered on ${cityName}, ${selectedCity?.state || 'India'}. No city-specific events seeded yet for ${cityName}; displaying all ${allEvents.length} tracked events across India.`}
            </p>
          </div>
          <Link
            to={`/map?city=${encodeURIComponent(cityName)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-semibold shadow-sm transition-all shrink-0 self-start lg:self-auto"
          >
            Open Full Map Explorer <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <EventClusterMap
          events={mapEvents}
          heightClass="h-[430px]"
          enableClustering={true}
          focusTarget={focusTarget}
          autoFit={false}
        />
      </div>
    </section>
  );
}
