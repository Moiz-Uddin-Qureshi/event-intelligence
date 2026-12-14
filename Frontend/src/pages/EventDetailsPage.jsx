import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  UserCheck,
  Navigation,
  ExternalLink,
  Mail,
  Users,
  Ticket,
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { eventService } from '../services/eventService';
import { getCategoryMeta } from '../constants/categories';
import {
  formatEventDate,
  formatEventTime,
  getDirectionsUrl,
  getEventStatus,
} from '../utils/geo';
import EventImage from '../components/EventImage';
import EventClusterMap from '../components/EventClusterMap';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function EventDetailsPage() {
  const { id } = useParams();
  const { events, loading } = useEvents();
  const cachedEvent = events.find((item) => String(item.id) === String(id));
  const [fetchedEvent, setFetchedEvent] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (cachedEvent || !id) return undefined;
    let active = true;
    setDetailLoading(true);
    eventService
      .fetchEventById(id)
      .then((data) => {
        if (active) setFetchedEvent(data);
      })
      .catch(() => {
        if (active) setFetchedEvent(null);
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, cachedEvent]);

  const event = cachedEvent || fetchedEvent;

  if ((loading && !event) || detailLoading) {
    return <LoadingState message="Loading event details..." />;
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Event not found"
          description="The event you are looking for may have been removed or the URL is incorrect."
          actionLabel="Back to Explore Events"
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const cat = getCategoryMeta(event.category);
  const status = getEventStatus(event.date);
  const directionsUrl = getDirectionsUrl(event.latitude, event.longitude, event.venue);

  return (
    <div className="bg-slate-50 pb-16">
      {/* Top Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 flex items-center justify-between">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Events
        </Link>

        <Link
          to="/manage"
          className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 transition-colors"
        >
          Manage in Console
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Banner Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-soft overflow-hidden">
          <div className="relative h-64 sm:h-80 lg:h-96 bg-slate-900">
            <EventImage
              src={event.image}
              alt={event.name}
              category={event.category}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${cat.badgeClass}`}>
                  {event.category}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    status === 'Upcoming'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-700 text-slate-100'
                  }`}
                >
                  {status}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {event.name}
              </h1>
            </div>
          </div>

          {/* Info Grid */}
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 cols: Description & Map */}
            <div className="lg:col-span-2 space-y-8">
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-2.5">About This Event</h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              {/* Location Interactive Map */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Event Location Map</h2>
                    <p className="text-xs text-slate-500">
                      {event.venue} • {event.address || event.city}
                    </p>
                  </div>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Get Directions
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <EventClusterMap
                  events={[event]}
                  heightClass="h-[340px]"
                  enableClustering={false}
                  focusTarget={{
                    lat: Number(event.latitude),
                    lng: Number(event.longitude),
                    zoom: 14,
                  }}
                  autoFit={false}
                />
              </div>
            </div>

            {/* Right Sidebar: Key Logistics */}
            <div className="space-y-4">
              <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Event Details
                </h3>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Date</p>
                    <p className="text-sm font-bold text-slate-900">
                      {formatEventDate(event.date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Start Time</p>
                    <p className="text-sm font-bold text-slate-900">
                      {formatEventTime(event.time)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Venue &amp; Address</p>
                    <p className="text-sm font-bold text-slate-900">{event.venue}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {event.address || event.city}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 mt-1">
                      {Number(event.latitude).toFixed(4)}, {Number(event.longitude).toFixed(4)}
                    </p>
                  </div>
                </div>

                {(event.attendees || event.price) && (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80">
                    {event.attendees && (
                      <div className="bg-white rounded-xl p-2.5 border border-slate-200/70">
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Users className="w-3 h-3 text-indigo-500" /> Expected
                        </p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">
                          {event.attendees.toLocaleString()}
                        </p>
                      </div>
                    )}
                    {event.price && (
                      <div className="bg-white rounded-xl p-2.5 border border-slate-200/70">
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Ticket className="w-3 h-3 text-purple-500" /> Entry
                        </p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{event.price}</p>
                      </div>
                    )}
                  </div>
                )}

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-semibold shadow-sm transition-all"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions
                </a>
              </div>

              {/* Organizer Card */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Organizer Information
                </h3>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{event.organizer}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3" />
                      {event.organizerEmail || 'contact@eventpulse.io'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
