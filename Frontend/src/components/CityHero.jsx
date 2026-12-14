import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, MapPin, Landmark, BarChart3 } from 'lucide-react';
import CityImage from './CityImage';
import CitySearch from './CitySearch';

export default function CityHero({
  selectedCity,
  onSelectCity,
  cityEventCount = 0,
  totalEventsCount = 0,
  activeCitiesCount = 1,
}) {
  const cityName = selectedCity?.name || 'Indore';
  const stateName = selectedCity?.state || 'Madhya Pradesh';
  const landmarkName = selectedCity?.landmark || 'Rajwada Palace';
  const heading = selectedCity?.heading || `Discover What's Happening in ${cityName}`;
  const description =
    selectedCity?.description ||
    `Explore technology events, cultural festivals, exhibitions and exciting experiences across ${cityName}.`;

  return (
    <section className="relative overflow-hidden bg-slate-950 border-b border-slate-800 min-h-[560px] flex items-center">
      {/* Dynamic Full-Width Landmark Background */}
      <div className="absolute inset-0">
        <CityImage
          cityName={cityName}
          src={selectedCity?.imageUrl}
          landmark={landmarkName}
          alt={`${landmarkName}, ${cityName}`}
          lazy={false}
          showFallbackText={false}
          className="w-full h-full object-cover object-center scale-[1.02]"
        />
        {/* Dark transparent gradient overlay for crisp text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/65 to-slate-950/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/50 via-transparent to-purple-950/50" />
      </div>

      {/* Hero Foreground */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 w-full">
        <div className="max-w-3xl mx-auto text-center">
          {/* Dynamic Location & Landmark Pill */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold mb-5 shadow-sm">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-300" />
              {cityName}, {stateName}
            </span>
            <span className="opacity-50">•</span>
            <span className="inline-flex items-center gap-1.5 text-indigo-200">
              <Landmark className="w-3.5 h-3.5" />
              {landmarkName}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12] drop-shadow-sm">
            {heading}
          </h1>

          <p className="mt-4 text-sm sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>

          {/* Dynamic City Search & Autocomplete */}
          <div className="mt-8">
            <CitySearch selectedCity={selectedCity} onSelectCity={onSelectCity} />
          </div>

          {/* Primary Hero CTAs */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/explore?city=${encodeURIComponent(cityName)}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg transition-all"
            >
              Explore Events in {cityName}
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to={`/map?city=${encodeURIComponent(cityName)}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-sm font-semibold shadow-lg transition-all"
            >
              <Globe2 className="w-4 h-4 text-indigo-600" />
              Explore Map
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-sm font-semibold transition-all"
            >
              <BarChart3 className="w-4 h-4 text-indigo-200" />
              Analytics
            </Link>
          </div>

          {/* Quick Live Stats */}
          <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg mx-auto pt-6 border-t border-white/15 text-white">
            <div>
              <p className="text-2xl font-extrabold">{cityEventCount}</p>
              <p className="text-xs font-medium text-slate-300 mt-0.5">
                Events in {cityName}
              </p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-indigo-300">{totalEventsCount}</p>
              <p className="text-xs font-medium text-slate-300 mt-0.5">Total Platform Events</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-purple-300">{activeCitiesCount}</p>
              <p className="text-xs font-medium text-slate-300 mt-0.5">Indian Cities</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
