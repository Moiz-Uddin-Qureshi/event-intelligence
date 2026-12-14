import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

function createPinIcon() {
  return L.divIcon({
    className: 'custom-event-marker',
    iconSize: [32, 38],
    iconAnchor: [16, 36],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:28px;height:28px;border-radius:9999px;background:#4f46e5;border:3px solid #ffffff;box-shadow:0 6px 14px rgba(79,70,229,0.45);"></div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:7px solid #4f46e5;margin-top:-2px;"></div>
      </div>
    `,
  });
}

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
    },
  });
  return null;
}

function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      map.setView([lat, lng], map.getZoom() < 5 ? 10 : map.getZoom());
    }
  }, [lat, lng, map]);
  return null;
}

export default function CoordinatePickerMap({ latitude, longitude, onChange }) {
  const parsedLat = Number(latitude);
  const parsedLng = Number(longitude);
  const hasValidCoords =
    latitude !== '' &&
    longitude !== '' &&
    !Number.isNaN(parsedLat) &&
    !Number.isNaN(parsedLng) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLng >= -180 &&
    parsedLng <= 180;

  const center = hasValidCoords ? [parsedLat, parsedLng] : [22.7196, 75.8577];
  const pinIcon = useMemo(() => createPinIcon(), []);

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 h-52 bg-slate-100 relative">
      <MapContainer
        center={center}
        zoom={hasValidCoords ? 11 : 2}
        className="w-full h-full"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onPick={onChange} />
        {hasValidCoords && (
          <>
            <Marker position={[parsedLat, parsedLng]} icon={pinIcon} />
            <RecenterMap lat={parsedLat} lng={parsedLng} />
          </>
        )}
      </MapContainer>
      <div className="absolute bottom-2 left-2 z-[400] bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-700 shadow border border-slate-200 pointer-events-none">
        Click anywhere on map to set Latitude &amp; Longitude
      </div>
    </div>
  );
}
