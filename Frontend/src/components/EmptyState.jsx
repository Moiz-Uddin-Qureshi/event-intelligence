import React from 'react';
import { CalendarX2 } from 'lucide-react';

export default function EmptyState({
  title = 'No events found',
  description = 'Try adjusting your search query, category filter, or location radius.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-soft max-w-lg mx-auto my-8">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
        <CalendarX2 className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-5 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
