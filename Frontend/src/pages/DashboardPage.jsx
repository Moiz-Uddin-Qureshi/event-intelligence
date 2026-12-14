import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ArrowUpRight,
  Plus,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { useEvents } from '../context/EventContext';
import { dashboardService } from '../services/dashboardService';
import { extractApiErrorMessage } from '../services/apiClient';
import { getCategoryMeta } from '../constants/categories';
import { formatEventDate, getEventStatus } from '../utils/geo';
import DashboardSidebar from '../components/DashboardSidebar';
import LoadingState from '../components/LoadingState';
import ErrorBanner from '../components/ErrorBanner';

const CHART_PALETTE = [
  '#4f46e5',
  '#7c3aed',
  '#2563eb',
  '#db2777',
  '#059669',
  '#ea580c',
  '#0891b2',
  '#6366f1',
];

export default function DashboardPage() {
  const { events, eventsVersion, loading: eventsLoading } = useEvents();

  const [stats, setStats] = useState(null);
  const [byCategory, setByCategory] = useState([]);
  const [monthlyCounts, setMonthlyCounts] = useState([]);
  const [byCity, setByCity] = useState([]);
  const [locationDensity, setLocationDensity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [summary, catStats, monthStats, cityStats, densityStats] = await Promise.all([
        dashboardService.getStatistics(),
        dashboardService.getCategoryStatistics(),
        dashboardService.getMonthlyStatistics(),
        dashboardService.getCityStatistics(),
        dashboardService.getLocationDensity(),
      ]);

      setStats(summary);
      setByCategory(
        (catStats || []).map((c) => ({
          ...c,
          color: getCategoryMeta(c.name).color,
        }))
      );
      setMonthlyCounts(monthStats || []);
      setByCity(cityStats || []);
      setLocationDensity(densityStats || []);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load dashboard analytics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [eventsVersion]);

  const recentEvents = useMemo(
    () => [...events].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5),
    [events]
  );

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-slate-50">
      <DashboardSidebar />

      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Intelligence Overview
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              Analytics Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Real-time metrics from Spring Boot &amp; MySQL across Indore venues, categories, and density hotspots.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/map"
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 text-xs font-semibold shadow-sm transition-colors"
            >
              Open Map View
            </Link>
            <Link
              to="/manage"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold shadow-sm hover:from-indigo-700 hover:to-purple-700 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add Event
            </Link>
          </div>
        </div>

        {error && <ErrorBanner message={error} onRetry={loadAnalytics} />}

        {loading || eventsLoading ? (
          <LoadingState message="Loading analytics from Spring Boot API..." />
        ) : (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Total Events
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-slate-900 mt-3">
                  {stats?.totalEvents ?? 0}
                </p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  Across {stats?.totalCategories ?? byCategory.length} active categories
                </p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Upcoming Events
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-blue-600 mt-3">
                  {stats?.upcomingEvents ?? 0}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Scheduled for upcoming dates
                </p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Completed Events
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-purple-600 mt-3">
                  {stats?.completedEvents ?? 0}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Archived &amp; completed sessions
                </p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Total Event Locations
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-slate-900 mt-3">
                  {stats?.totalEventLocations ?? 0}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Across {stats?.totalCities ?? byCity.length} active city hub(s)
                </p>
              </div>
            </div>

            {/* Row 1: Monthly Event Statistics & Category Distribution Donut */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-soft">
                <div className="mb-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Monthly Event Statistics
                  </h2>
                  <p className="text-xs text-slate-500">
                    Monthly cadence of upcoming vs. completed events across the year
                  </p>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={monthlyCounts}
                      margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorUpcoming" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#9333ea" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Area
                        type="monotone"
                        dataKey="upcoming"
                        name="Upcoming Events"
                        stroke="#4f46e5"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorUpcoming)"
                      />
                      <Area
                        type="monotone"
                        dataKey="completed"
                        name="Completed Events"
                        stroke="#9333ea"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorCompleted)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Event Distribution Donut */}
              <div className="lg:col-span-4 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-soft flex flex-col">
                <div className="mb-2">
                  <h2 className="text-base font-bold text-slate-900">
                    Event Distribution
                  </h2>
                  <p className="text-xs text-slate-500">
                    Share of events by category
                  </p>
                </div>
                <div className="h-64 w-full flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={byCategory}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={84}
                        paddingAngle={3}
                      >
                        {byCategory.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color || CHART_PALETTE[idx % CHART_PALETTE.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-1 gap-y-1.5 pt-2 border-t border-slate-100">
                  {byCategory.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 truncate text-slate-600">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="font-bold text-slate-800">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Events by Category & Area Location Density */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Events by Category Bar Chart */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-soft">
                <div className="mb-4">
                  <h2 className="text-base font-bold text-slate-900">Events by Category</h2>
                  <p className="text-xs text-slate-500">
                    Total event volume across Indore verticals
                  </p>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={byCategory}
                      margin={{ top: 8, right: 12, left: -18, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        height={54}
                      />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" name="Events" radius={[8, 8, 0, 0]}>
                        {byCategory.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color || CHART_PALETTE[idx % CHART_PALETTE.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Location Density by Indore Area */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-soft">
                <div className="mb-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Location Density by Area
                  </h2>
                  <p className="text-xs text-slate-500">
                    Event concentration across Indore geographical zones (/api/dashboard/location-density)
                  </p>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={locationDensity.slice(0, 8)}
                      layout="vertical"
                      margin={{ top: 8, right: 20, left: 16, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <YAxis
                        type="category"
                        dataKey="area"
                        width={110}
                        tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                      <Bar
                        dataKey="eventCount"
                        name="Events in Area"
                        fill="url(#areaBarGrad)"
                        radius={[0, 8, 8, 0]}
                      />
                      <defs>
                        <linearGradient id="areaBarGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#4f46e5" />
                          <stop offset="100%" stopColor="#9333ea" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Events by City + Recent Events */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-soft">
                <div className="mb-4">
                  <h2 className="text-base font-bold text-slate-900">Events by City</h2>
                  <p className="text-xs text-slate-500">
                    City-level distribution (/api/dashboard/city-statistics)
                  </p>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byCity} margin={{ top: 8, right: 16, left: -16, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="city" tick={{ fontSize: 12, fill: '#334155' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" name="Events" fill="#2563eb" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-soft overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Latest Scheduled Events
                    </h2>
                    <p className="text-xs text-slate-500">
                      Quick jump to event details or management console
                    </p>
                  </div>
                  <Link
                    to="/manage"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Manage All →
                  </Link>
                </div>
                <div className="divide-y divide-slate-100">
                  {recentEvents.map((ev) => {
                    const status = getEventStatus(ev.date);
                    return (
                      <div
                        key={ev.id}
                        className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/80 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{ev.name}</p>
                          <p className="text-xs text-slate-500">
                            {ev.venue}, {ev.city} • {formatEventDate(ev.date)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                              status === 'Upcoming'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {status}
                          </span>
                          <Link
                            to={`/events/${ev.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                          >
                            View <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
