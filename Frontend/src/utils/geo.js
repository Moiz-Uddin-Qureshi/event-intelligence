/**
 * Calculate Haversine distance in kilometers between two coordinates.
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (
    lat1 == null ||
    lon1 == null ||
    lat2 == null ||
    lon2 == null ||
    Number.isNaN(lat1) ||
    Number.isNaN(lon1) ||
    Number.isNaN(lat2) ||
    Number.isNaN(lon2)
  ) {
    return null;
  }

  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Determine whether an event date is upcoming or completed relative to today.
 */
export function getEventStatus(dateStr) {
  if (!dateStr) return 'Upcoming';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const eventDate = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(eventDate.getTime())) return 'Upcoming';
  return eventDate >= today ? 'Upcoming' : 'Completed';
}

/**
 * Format YYYY-MM-DD into a human-friendly date string.
 */
export function formatEventDate(dateStr) {
  if (!dateStr) return 'TBA';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Check whether an event date (YYYY-MM-DD) matches a free-text search query
 * across ISO, formatted (e.g. "Dec 5, 2026", "December 2026"), and
 * numeric slash/dash date formats.
 */
export function matchesEventDateQuery(dateStr, query) {
  if (!dateStr || !query) return false;
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q) return true;

  const raw = String(dateStr).trim().toLowerCase();
  if (raw.includes(q)) return true;

  const formattedShort = formatEventDate(dateStr).toLowerCase();
  if (formattedShort.includes(q)) return true;

  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;

  const monthShort = d.toLocaleDateString('en-US', { month: 'short' }).toLowerCase();
  const monthLong = d.toLocaleDateString('en-US', { month: 'long' }).toLowerCase();
  const day = d.getDate();
  const dayPadded = String(day).padStart(2, '0');
  const month = d.getMonth() + 1;
  const monthPadded = String(month).padStart(2, '0');
  const year = d.getFullYear();

  const candidates = [
    `${monthLong} ${day}, ${year}`,
    `${monthLong} ${dayPadded}, ${year}`,
    `${monthShort} ${dayPadded}, ${year}`,
    `${monthShort} ${year}`,
    `${monthLong} ${year}`,
    `${day} ${monthShort} ${year}`,
    `${dayPadded} ${monthShort} ${year}`,
    `${day} ${monthLong} ${year}`,
    `${dayPadded} ${monthLong} ${year}`,
    `${dayPadded}/${monthPadded}/${year}`,
    `${day}/${month}/${year}`,
    `${monthPadded}/${dayPadded}/${year}`,
    `${month}/${day}/${year}`,
    `${year}/${monthPadded}/${dayPadded}`,
    `${dayPadded}-${monthPadded}-${year}`,
    `${day}-${month}-${year}`,
  ];

  return candidates.some((c) => c.includes(q));
}

/**
 * Format 24-hour HH:mm string into 12-hour format.
 */
export function formatEventTime(timeStr) {
  if (!timeStr) return 'TBA';
  const [hStr, mStr] = timeStr.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Build Google Maps directions URL for an event coordinate.
 */
export function getDirectionsUrl(lat, lng, venue = '') {
  const destination =
    lat != null && lng != null ? `${lat},${lng}` : encodeURIComponent(venue);
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}
