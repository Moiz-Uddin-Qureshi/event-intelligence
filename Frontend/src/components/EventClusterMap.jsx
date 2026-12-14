import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Circle, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';
import { Plus, Minus, LocateFixed } from 'lucide-react';
import { getCategoryMeta } from '../constants/categories';
import { formatEventDate, formatEventTime } from '../utils/geo';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CATEGORY_SVG_PATHS = {
  Technology:
    '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  'Running & Sports':
    '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  'Mela & Cultural':
    '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  Educational:
    '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  'Business & Entertainment':
    '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  Music:
    '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  Business:
    '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  Sports:
    '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
};

function createEventDivIcon(category, isSelected = false) {
  const meta = getCategoryMeta(category);
  const svgPath =
    CATEGORY_SVG_PATHS[category] ||
    '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>';

  const ring = isSelected
    ? 'box-shadow: 0 0 0 4px rgba(79,70,229,0.35), 0 10px 18px rgba(15,23,42,0.35); transform: scale(1.12);'
    : 'box-shadow: 0 6px 14px rgba(15,23,42,0.28);';

  return L.divIcon({
    className: 'custom-event-marker',
    iconSize: [38, 44],
    iconAnchor: [19, 42],
    popupAnchor: [0, -38],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:34px;height:34px;border-radius:12px;background:${meta.color};border:2.5px solid #ffffff;display:flex;align-items:center;justify-content:center;color:#ffffff;${ring}transition:transform 0.2s;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            ${svgPath}
          </svg>
        </div>
        <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid ${meta.color};margin-top:-1px;"></div>
      </div>
    `,
  });
}

function createUserLocationIcon() {
  return L.divIcon({
    className: 'custom-event-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    html: `
      <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;width:24px;height:24px;border-radius:9999px;background:rgba(37,99,235,0.25);"></span>
        <span style="width:12px;height:12px;border-radius:9999px;background:#2563eb;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></span>
      </div>
    `,
  });
}

function ClusterLayer({ events, selectedEventId, enableClustering }) {
  const map = useMap();
  const navigate = useNavigate();

  useEffect(() => {
    const validEvents = events.filter(
      (ev) =>
        ev.latitude != null &&
        ev.longitude != null &&
        !Number.isNaN(Number(ev.latitude)) &&
        !Number.isNaN(Number(ev.longitude))
    );

    const group = enableClustering
      ? L.markerClusterGroup({
          chunkedLoading: true,
          maxClusterRadius: 52,
          spiderfyOnMaxZoom: true,
          showCoverageOnHover: false,
          iconCreateFunction: (cluster) => {
            const count = cluster.getChildCount();
            const size = count >= 10 ? 44 : 38;
            return L.divIcon({
              html: `
                <div style="width:${size}px;height:${size}px;border-radius:9999px;background:linear-gradient(135deg,#4f46e5,#9333ea);color:#fff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;border:3px solid rgba(255,255,255,0.92);box-shadow:0 8px 18px rgba(79,70,229,0.4);">
                  ${count}
                </div>
              `,
              className: 'custom-cluster-icon',
              iconSize: [size, size],
            });
          },
        })
      : L.layerGroup();

    validEvents.forEach((ev) => {
      const meta = getCategoryMeta(ev.category);
      const marker = L.marker([Number(ev.latitude), Number(ev.longitude)], {
        icon: createEventDivIcon(ev.category, ev.id === selectedEventId),
      });

      const popupHtml = `
        <div style="font-family:Inter,system-ui,sans-serif;background:#fff;">
          <div style="position:relative;height:112px;background:linear-gradient(135deg,#4f46e5,#9333ea);overflow:hidden;">
            ${
              ev.image
                ? `<img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.name)}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'" />`
                : ''
            }
            <span style="position:absolute;top:8px;left:8px;background:${meta.color};color:#fff;font-size:10px;font-weight:700;padding:3px 9px;border-radius:9999px;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
              ${escapeHtml(ev.category)}
            </span>
          </div>
          <div style="padding:12px 14px;">
            <h4 style="margin:0;font-size:14px;font-weight:700;color:#0f172a;line-height:1.3;">
              ${escapeHtml(ev.name)}
            </h4>
            <p style="margin:6px 0 2px;font-size:11.5px;color:#475569;font-weight:500;">
              📅 ${escapeHtml(formatEventDate(ev.date))} • ${escapeHtml(formatEventTime(ev.time))}
            </p>
            <p style="margin:0 0 10px;font-size:11.5px;color:#64748b;">
              📍 ${escapeHtml(ev.venue)}, ${escapeHtml(ev.city)}
            </p>
            <button
              type="button"
              data-event-id="${escapeHtml(ev.id)}"
              class="popup-details-btn"
              style="width:100%;padding:7px 10px;border:none;border-radius:9px;background:linear-gradient(90deg,#4f46e5,#7c3aed);color:#fff;font-size:12px;font-weight:600;cursor:pointer;"
            >
              View Event Details →
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 280 });
      group.addLayer(marker);
    });

    map.addLayer(group);

    const handlePopupOpen = (e) => {
      const popupEl = e.popup.getElement();
      if (!popupEl) return;
      const btn = popupEl.querySelector('.popup-details-btn');
      if (btn) {
        btn.onclick = () => {
          const id = btn.getAttribute('data-event-id');
          if (id) navigate(`/events/${id}`);
        };
      }
    };

    map.on('popupopen', handlePopupOpen);

    return () => {
      map.off('popupopen', handlePopupOpen);
      map.removeLayer(group);
    };
  }, [events, selectedEventId, enableClustering, map, navigate]);

  return null;
}

function MapController({ focusTarget, fitEvents }) {
  const map = useMap();

  useEffect(() => {
    if (focusTarget?.lat != null && focusTarget?.lng != null) {
      map.flyTo([focusTarget.lat, focusTarget.lng], focusTarget.zoom || 13, {
        duration: 0.9,
      });
    }
  }, [focusTarget, map]);

  useEffect(() => {
    if (!focusTarget && fitEvents && fitEvents.length > 0) {
      const coords = fitEvents
        .filter((e) => e.latitude != null && e.longitude != null)
        .map((e) => [Number(e.latitude), Number(e.longitude)]);
      if (coords.length > 1) {
        map.fitBounds(coords, { padding: [45, 45], maxZoom: 12 });
      } else if (coords.length === 1) {
        map.setView(coords[0], 12);
      }
    }
  }, [fitEvents, focusTarget, map]);

  return null;
}

function CustomZoomControls({ onLocate, locating }) {
  const map = useMap();

  return (
    <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
      <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col">
        <button
          type="button"
          onClick={() => map.zoomIn()}
          className="p-2.5 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border-b border-slate-100"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => map.zoomOut()}
          className="p-2.5 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {onLocate && (
        <button
          type="button"
          onClick={onLocate}
          disabled={locating}
          className="p-2.5 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-colors disabled:opacity-60"
          title="Detect my current location"
          aria-label="Detect my current location"
        >
          <LocateFixed className={`w-4 h-4 ${locating ? 'animate-pulse' : ''}`} />
        </button>
      )}
    </div>
  );
}

export default function EventClusterMap({
  events = [],
  heightClass = 'h-[540px]',
  enableClustering = true,
  userLocation = null,
  radiusKm = null,
  focusTarget = null,
  selectedEventId = null,
  onLocate = null,
  locating = false,
  autoFit = true,
}) {
  const userIcon = useMemo(() => createUserLocationIcon(), []);

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 shadow-soft bg-slate-100`}>
      <MapContainer
        center={[22.7196, 75.8577]}
        zoom={11}
        zoomControl={false}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ClusterLayer
          events={events}
          selectedEventId={selectedEventId}
          enableClustering={enableClustering}
        />

        <MapController
          focusTarget={focusTarget}
          fitEvents={autoFit ? events : null}
        />

        {userLocation && (
          <>
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon} />
            {radiusKm && radiusKm > 0 && (
              <Circle
                center={[userLocation.lat, userLocation.lng]}
                radius={radiusKm * 1000}
                pathOptions={{
                  color: '#4f46e5',
                  fillColor: '#6366f1',
                  fillOpacity: 0.1,
                  weight: 1.5,
                  dashArray: '6 4',
                }}
              />
            )}
          </>
        )}

        <CustomZoomControls onLocate={onLocate} locating={locating} />
      </MapContainer>
    </div>
  );
}
