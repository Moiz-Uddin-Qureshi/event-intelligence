import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useEvents } from '../context/EventContext';

export default function Toast() {
  const { toast, setToast } = useEvents();
  if (!toast) return null;

  const styles = {
    success: 'bg-slate-900 text-white border-indigo-500/40',
    info: 'bg-slate-900 text-white border-blue-400/40',
    error: 'bg-rose-600 text-white border-rose-400',
  };

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div className="fixed bottom-5 right-5 z-[1100] animate-fade-in">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border ${styles[toast.type] || styles.success}`}
      >
        <Icon className="w-5 h-5 text-indigo-400 shrink-0" />
        <p className="text-sm font-medium pr-2">{toast.message}</p>
        <button
          onClick={() => setToast(null)}
          className="p-1 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
