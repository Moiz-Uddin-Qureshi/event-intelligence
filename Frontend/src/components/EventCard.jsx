import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, ArrowUpRight, UserCheck, Navigation } from 'lucide-react';
import { getCategoryMeta } from '../constants/categories';
import { formatEventDate, formatEventTime, getEventStatus } from '../utils/geo';
import EventImage from './EventImage';

export default function EventCard({ event, distanceKm = null }) {
  const cat = getCategoryMeta(event.category);
  const status = getEventStatus(event.date);

  return (
    <Link
      to={`/events/${event.id}`}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-soft hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      <div className="relative h-48 overflow-hidden bg-slate-100">
        <EventImage
          src={event.image}
          alt={event.name}
          category={event.category}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${cat.badgeClass}`}
          >
            {event.category}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md ${
              status === 'Upcoming'
                ? 'bg-emerald-500/90 text-white'
                : 'bg-slate-800/80 text-slate-100'
            }`}
          >
            {status}
          </span>
        </div>

        {distanceKm != null && (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-slate-800 text-[11px] font-bold shadow-sm flex items-center gap-1">
            <Navigation className="w-3 h-3 text-indigo-600" />
            {distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1)} km`}
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-medium">
          <span className="flex items-center gap-1.5 bg-slate-900/50 backdrop-blur-sm px-2.5 py-1 rounded-lg">
            <Calendar className="w-3.5 h-3.5 text-indigo-300" />
            {formatEventDate(event.date)}
          </span>
          <span className="flex items-center gap-1 bg-slate-900/50 backdrop-blur-sm px-2.5 py-1 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-purple-300" />
            {formatEventTime(event.time)}
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
          {event.name}
        </h3>
        <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed flex-1">
          {event.description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="truncate font-medium">
              {event.venue}, {event.city}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-500 truncate">
              <UserCheck className="w-3.5 h-3.5 text-purple-500 shrink-0" />
              <span className="truncate">{event.organizer}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform shrink-0">
              Details <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
