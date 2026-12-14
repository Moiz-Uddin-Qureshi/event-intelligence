import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  MapPin,
  BarChart3,
  Layers,
  ShieldCheck,
  Zap,
  ArrowRight,
  Globe2,
} from 'lucide-react';

const CAPABILITIES = [
  {
    icon: MapPin,
    title: 'Interactive Geospatial Mapping',
    description:
      'Powered by Leaflet and OpenStreetMap with dynamic marker clustering, category-coded pins, geolocation radar, and instant venue popups.',
  },
  {
    icon: BarChart3,
    title: 'Actionable Event Analytics',
    description:
      'Monitor event lifecycle status, regional concentration by city, category distribution, and monthly scheduling trends via Recharts.',
  },
  {
    icon: Layers,
    title: 'Full Event Lifecycle CRUD',
    description:
      'Create, edit, preview, and manage events with image uploads, coordinate picking directly on the map, and instant validation.',
  },
  {
    icon: Zap,
    title: 'Smart Proximity Filtering',
    description:
      'Calculate real-time Haversine distances from your live browser coordinates to surface nearby conferences, concerts, and workshops.',
  },
  {
    icon: ShieldCheck,
    title: 'Reliable SaaS Architecture',
    description:
      'Built with React, Tailwind CSS, Axios service integration, and persistent local state so teams can operate seamlessly.',
  },
  {
    icon: Globe2,
    title: 'Global Coverage Ready',
    description:
      'Designed for multi-city event networks spanning North America, Europe, and Asia-Pacific with responsive desktop and mobile views.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-slate-50">
      {/* Banner */}
      <section className="bg-white border-b border-slate-200/80 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center mx-auto mb-5 shadow-glow">
            <Compass className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            About EventPulse Intelligence
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            EventPulse is an Event Intelligence &amp; Management System engineered to unite
            interactive geospatial discovery, organizer CRUD workflows, and executive analytics
            into one unified platform.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
            >
              Explore Interactive Map <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors"
            >
              View Analytics Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Platform Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Built for Event Organizers &amp; Explorers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft hover:shadow-lg transition-shadow"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
