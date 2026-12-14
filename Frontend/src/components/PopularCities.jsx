import React from 'react';
import { POPULAR_CITIES } from '../constants/cities';
import CityCard from './CityCard';

export default function PopularCities({ selectedCity, onSelectCity, eventsByCityCount = {} }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Explore Across India
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Popular Cities &amp; Landmarks
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Click any city card to switch the hero landmark, local event feed, and interactive map.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {POPULAR_CITIES.map((city) => {
          const isSelected =
            selectedCity?.name?.toLowerCase() === city.name.toLowerCase();
          const count = eventsByCityCount[city.name.toLowerCase()] || 0;
          return (
            <CityCard
              key={city.name}
              city={city}
              isSelected={isSelected}
              eventCount={count}
              onSelect={onSelectCity}
            />
          );
        })}
      </div>
    </section>
  );
}
