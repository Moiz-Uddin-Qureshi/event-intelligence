import React, { useEffect, useState } from 'react';
import { X, Upload, MapPin, Save, Image as ImageIcon, Loader2 } from 'lucide-react';
import { EVENT_CATEGORIES } from '../constants/categories';
import { eventService } from '../services/eventService';
import { extractApiErrorMessage } from '../services/apiClient';
import CoordinatePickerMap from './CoordinatePickerMap';

const INITIAL_FORM = {
  name: '',
  description: '',
  category: 'Technology',
  image: '',
  date: '',
  time: '10:00',
  endTime: '',
  venue: '',
  area: '',
  address: '',
  city: 'Indore',
  state: 'Madhya Pradesh',
  country: 'India',
  latitude: '22.7533',
  longitude: '75.8937',
  organizer: '',
  organizerEmail: '',
  attendees: '250',
  price: 'Free',
};

const PRESET_IMAGES = [
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
];

export default function EventFormModal({ isOpen, onClose, onSubmit, initialEvent = null }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (initialEvent) {
      setForm({
        name: initialEvent.name || '',
        description: initialEvent.description || '',
        category: initialEvent.category || 'Technology',
        image: initialEvent.image || '',
        date: initialEvent.date || '',
        time: initialEvent.time || '10:00',
        endTime: initialEvent.endTime || '',
        venue: initialEvent.venue || '',
        area: initialEvent.area || '',
        address: initialEvent.address || '',
        city: initialEvent.city || 'Indore',
        state: initialEvent.state || 'Madhya Pradesh',
        country: initialEvent.country || 'India',
        latitude:
          initialEvent.latitude != null ? String(initialEvent.latitude) : '22.7533',
        longitude:
          initialEvent.longitude != null ? String(initialEvent.longitude) : '75.8937',
        organizer: initialEvent.organizer || '',
        organizerEmail: initialEvent.organizerEmail || '',
        attendees:
          initialEvent.attendees != null ? String(initialEvent.attendees) : '250',
        price: initialEvent.price || initialEvent.entryPrice || 'Free',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [initialEvent, isOpen]);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, image: 'Please select a valid image file.' }));
      return;
    }
    setUploadingImage(true);
    setErrors((prev) => ({ ...prev, image: undefined }));
    try {
      const uploadedUrl = await eventService.uploadImage(file);
      updateField('image', uploadedUrl);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        image: extractApiErrorMessage(err, 'Image upload failed (Admin login required).'),
      }));
    } finally {
      setUploadingImage(false);
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      nextErrors.name = 'Event name must be at least 3 characters.';
    }
    if (!form.description.trim() || form.description.trim().length < 15) {
      nextErrors.description = 'Description must be at least 15 characters.';
    }
    if (!form.category) {
      nextErrors.category = 'Please select an event category.';
    }
    if (!form.date) {
      nextErrors.date = 'Event date is required.';
    }
    if (!form.time) {
      nextErrors.time = 'Event time is required.';
    }
    if (!form.venue.trim()) {
      nextErrors.venue = 'Venue name is required.';
    }
    if (!form.city.trim()) {
      nextErrors.city = 'City is required.';
    }
    if (!form.organizer.trim()) {
      nextErrors.organizer = 'Organizer name is required.';
    }

    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    if (form.latitude === '' || Number.isNaN(lat) || lat < -90 || lat > 90) {
      nextErrors.latitude = 'Latitude must be between -90 and 90.';
    }
    if (form.longitude === '' || Number.isNaN(lng) || lng < -180 || lng > 180) {
      nextErrors.longitude = 'Longitude must be between -180 and 180.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        venue: form.venue.trim(),
        area: form.area.trim() || form.venue.trim(),
        address: form.address.trim() || `${form.venue.trim()}, ${form.city.trim()}`,
        city: form.city.trim(),
        state: form.state.trim() || 'Madhya Pradesh',
        country: form.country.trim() || 'India',
        organizer: form.organizer.trim(),
        organizerEmail: form.organizerEmail.trim() || null,
        attendees: Number(form.attendees) || 250,
        price: form.price.trim() || 'Free',
        endTime: form.endTime || null,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl my-8 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {initialEvent ? 'Edit Event' : 'Create New Event'}
            </h2>
            <p className="text-xs text-slate-500">
              Fill in event details and pick exact coordinates on the map.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Event Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g., Global Spatial Intelligence Summit"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
            </div>

            {/* 3. Event Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-xs text-rose-600 mt-1">{errors.category}</p>
              )}
            </div>

            {/* 11. Organizer Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Organizer Name *
              </label>
              <input
                type="text"
                value={form.organizer}
                onChange={(e) => updateField('organizer', e.target.value)}
                placeholder="e.g., Vertex Tech Collective"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
              {errors.organizer && (
                <p className="text-xs text-rose-600 mt-1">{errors.organizer}</p>
              )}
            </div>

            {/* 5. Event Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Date *
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => updateField('date', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
              {errors.date && <p className="text-xs text-rose-600 mt-1">{errors.date}</p>}
            </div>

            {/* 6. Event Time */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Start Time *
              </label>
              <input
                type="time"
                value={form.time}
                onChange={(e) => updateField('time', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
              {errors.time && <p className="text-xs text-rose-600 mt-1">{errors.time}</p>}
            </div>

            {/* End Time & Entry Price */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                End Time
              </label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => updateField('endTime', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Entry Price
              </label>
              <input
                type="text"
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
                placeholder="e.g., Free or ₹499"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            {/* Expected Visitors & Organizer Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Expected Visitors
              </label>
              <input
                type="number"
                min="1"
                value={form.attendees}
                onChange={(e) => updateField('attendees', e.target.value)}
                placeholder="250"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Organizer Email
              </label>
              <input
                type="email"
                value={form.organizerEmail}
                onChange={(e) => updateField('organizerEmail', e.target.value)}
                placeholder="contact@organizer.in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            {/* 7. Venue Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Venue Name *
              </label>
              <input
                type="text"
                value={form.venue}
                onChange={(e) => updateField('venue', e.target.value)}
                placeholder="e.g., Moscone Center West"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
              {errors.venue && <p className="text-xs text-rose-600 mt-1">{errors.venue}</p>}
            </div>

            {/* 8. City & Area */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                City *
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="e.g., Indore"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
              {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Area / Zone
              </label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => updateField('area', e.target.value)}
                placeholder="e.g., Vijay Nagar"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                State
              </label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                placeholder="e.g., Madhya Pradesh"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            {/* Street Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Venue Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="e.g., 800 Howard St, San Francisco, CA 94103"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            {/* 2. Event Description */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Description *
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Describe the schedule, highlights, and what attendees can expect..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
              {errors.description && (
                <p className="text-xs text-rose-600 mt-1">{errors.description}</p>
              )}
            </div>

            {/* 4. Event Image Upload & URL */}
            <div className="sm:col-span-2 space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                Event Image (Upload file or paste URL)
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold cursor-pointer transition-colors shrink-0">
                  {uploadingImage ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {uploadingImage ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingImage}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <div className="relative flex-1">
                  <ImageIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => updateField('image', e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] text-slate-400 font-medium">Quick Presets:</span>
                {PRESET_IMAGES.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => updateField('image', url)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                  >
                    Preset #{idx + 1}
                  </button>
                ))}
              </div>

              {form.image && (
                <div className="h-32 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={form.image}
                    alt="Event preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {errors.image && <p className="text-xs text-rose-600">{errors.image}</p>}
            </div>

            {/* 9 & 10. Latitude & Longitude + Map Picker */}
            <div className="sm:col-span-2 space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Geolocation Coordinates
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Latitude *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) => updateField('latitude', e.target.value)}
                    placeholder="37.7749"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                  />
                  {errors.latitude && (
                    <p className="text-xs text-rose-600 mt-1">{errors.latitude}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Longitude *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) => updateField('longitude', e.target.value)}
                    placeholder="-122.4194"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                  />
                  {errors.longitude && (
                    <p className="text-xs text-rose-600 mt-1">{errors.longitude}</p>
                  )}
                </div>
              </div>

              <CoordinatePickerMap
                latitude={form.latitude}
                longitude={form.longitude}
                onChange={(lat, lng) => {
                  updateField('latitude', String(lat));
                  updateField('longitude', String(lng));
                }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-semibold shadow-sm transition-all disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {submitting
                ? 'Saving...'
                : initialEvent
                  ? 'Save Changes'
                  : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
