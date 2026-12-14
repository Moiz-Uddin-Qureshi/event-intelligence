import React from 'react';
import { MapPin, Landmark, ArrowUpRight } from 'lucide-react';
import CityImage from './CityImage';

export default function CityCard({ city, isSelected = false, eventCount = 0, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(city)}
      className={`group text-left bg-white rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col w-full ${
        isSelected
          ? 'border-indigo-600 ring-2 ring-indigo-500/30 shadow-xl -translate-y-0.5'
          : 'border-slate-200/90 shadow-soft hover:shadow-xl hover:-translate-y-1 hover:border-indigo-300'
      }`}
    >
      <div className="relative h-40 w-full overflow-hidden bg-slate-900">
        <CityImage
          cityName={city.name}
          src={city.imageUrl}
          landmark={city.landmark}
          alt={`${city.landmark}, ${city.name}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

        {isSelected && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-indigo-600 text-white text-[11px] font-bold shadow-sm">
            Active City
          </span>
        )}

        {eventCount > 0 && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-bold shadow-sm">
            {eventCount} events
          </span>
        )}

        <div className="absolute bottom-3 left-3 right-3 text-white">
          <h3 className="text-lg font-extrabold leading-tight flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-indigo-300 shrink-0" />
            {city.name}
          </h3>
          <p className="text-xs text-slate-200">{city.state}</p>
        </div>
      </div>

      <div className="p-4 flex items-center justify-between gap-2 w-full">
        <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5 truncate">
          <Landmark className="w-3.5 h-3.5 text-purple-500 shrink-0" />
          <span className="truncate">{city.landmark}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:translate-x-0.5 transition-transform shrink-0">
          Explore City <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </button>
  );
}
