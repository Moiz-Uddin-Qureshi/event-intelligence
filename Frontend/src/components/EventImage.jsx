import React, { useState } from 'react';
import { Calendar, Sparkles } from 'lucide-react';
import { getCategoryMeta } from '../constants/categories';

export default function EventImage({ src, alt, category, className = '' }) {
  const [failed, setFailed] = useState(false);
  const meta = getCategoryMeta(category);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-indigo-500/90 via-purple-600/90 to-blue-600/90 text-white p-4 ${className}`}
      >
        <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-2">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider opacity-90">
          {meta.name}
        </span>
        <span className="text-[11px] opacity-75 mt-0.5 flex items-center gap-1">
          <Calendar className="w-3 h-3" /> EventPulse
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'Event banner'}
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
