import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCog,
  Map,
  Compass,
  Home,
  Info,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { useEvents } from '../context/EventContext';

const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Analytics Overview', icon: LayoutDashboard },
  { to: '/manage', label: 'Manage Events', icon: CalendarCog },
  { to: '/map', label: 'Interactive Map', icon: Map },
  { to: '/explore', label: 'Explore Events', icon: Compass },
  { to: '/about', label: 'Platform Info', icon: Info },
  { to: '/', label: 'Back to Home', icon: Home },
];

export default function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { refreshEvents } = useEvents();

  return (
    <aside
      className={`bg-white border-r border-slate-200/90 shrink-0 transition-all duration-300 flex flex-col ${
        collapsed ? 'w-[74px]' : 'w-64'
      } hidden md:flex`}
    >
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        {!collapsed && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Workspace
            </p>
            <p className="text-sm font-bold text-slate-900">Event Console</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors ml-auto"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="p-3 space-y-1 flex-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-2">
        <button
          onClick={refreshEvents}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          title="Refresh live data from backend"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Refresh Live Data</span>}
        </button>

        {!collapsed && (
          <Link
            to="/manage"
            className="block w-full text-center px-3 py-2 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors"
          >
            + Quick Add Event
          </Link>
        )}
      </div>
    </aside>
  );
}
