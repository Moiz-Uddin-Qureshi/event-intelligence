import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  MapPin,
  Calendar,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { EVENT_CATEGORIES, getCategoryMeta } from '../constants/categories';
import {
  formatEventDate,
  formatEventTime,
  getEventStatus,
  matchesEventDateQuery,
} from '../utils/geo';
import DashboardSidebar from '../components/DashboardSidebar';
import EventFormModal from '../components/EventFormModal';
import EventImage from '../components/EventImage';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function ManageEventsPage() {
  const { events, loading, addEvent, editEvent, removeEvent, user } = useEvents();
  const isAdmin = user?.role === 'ADMIN';

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      const matchesQuery =
        !q ||
        ev.name?.toLowerCase().includes(q) ||
        ev.city?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q) ||
        ev.organizer?.toLowerCase().includes(q) ||
        matchesEventDateQuery(ev.date, q);
      const matchesCategory =
        categoryFilter === 'All' || ev.category === categoryFilter;
      return matchesQuery && matchesCategory;
    });
  }, [events, query, categoryFilter]);

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (ev) => {
    setEditingEvent(ev);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    if (editingEvent) {
      await editEvent(editingEvent.id, payload);
    } else {
      await addEvent(payload);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await removeEvent(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-slate-50">
      <DashboardSidebar />

      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Event Operations
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              Manage Events
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Create, edit, geolocate, and maintain your organization&apos;s live event catalog.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-semibold shadow-sm transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add New Event
          </button>
        </div>

        {/* Admin Auth Notice */}
        {!isAdmin && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-amber-900">
                  Admin Login Required for Mutations
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Spring Boot protects POST, PUT, and DELETE event operations with JWT ADMIN role. Sign in with the dev admin account to create, edit, or delete events.
                </p>
              </div>
            </div>
            <Link
              to="/auth"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0 self-start sm:self-auto transition-colors"
            >
              Sign In as Admin
            </Link>
          </div>
        )}

        {/* Search & Filter */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-soft p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter events by title, date, venue, city, or organizer..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:w-56 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          >
            <option value="All">All Categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Content */}
        {loading ? (
          <LoadingState message="Loading event records..." />
        ) : filteredEvents.length === 0 ? (
          <EmptyState
            title="No events to manage"
            description="No events match your search criteria. Create a new event or clear your filters."
            actionLabel="Add New Event"
            onAction={handleOpenCreate}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Event</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Date &amp; Time</th>
                    <th className="py-3.5 px-4">Location &amp; Coords</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredEvents.map((ev) => {
                    const cat = getCategoryMeta(ev.category);
                    const status = getEventStatus(ev.date);
                    return (
                      <tr
                        key={ev.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                              <EventImage
                                src={ev.image}
                                alt={ev.name}
                                category={ev.category}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[220px]">
                                {ev.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                By {ev.organizer}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${cat.bgClass}`}
                          >
                            {ev.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                            {formatEventDate(ev.date)}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 pl-5">
                            {formatEventTime(ev.time)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-xs font-semibold text-slate-800 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                            <span className="truncate max-w-[180px]">
                              {ev.venue}, {ev.city}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono mt-0.5 pl-4">
                            {Number(ev.latitude).toFixed(4)}, {Number(ev.longitude).toFixed(4)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              status === 'Upcoming'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/events/${ev.id}`}
                              className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                              title="View event details"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(ev)}
                              className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title="Edit event"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(ev)}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete event"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <EventFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        initialEvent={editingEvent}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[1050] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Delete Event?</h3>
            <p className="text-sm text-slate-500 mt-1.5">
              Are you sure you want to delete{' '}
              <strong className="text-slate-800">{deleteTarget.name}</strong>? This action
              cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
              >
                Delete Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
