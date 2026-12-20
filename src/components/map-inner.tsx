"use client";

import { Circle, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type MapPoint = {
  id: string;
  lat: number;
  lng: number;
  name: string;
  subtitle?: string;
  href?: string;
  isBusiness?: boolean;
};

export default function MapInner({
  center,
  radiusKm,
  points,
  height = "420px",
}: {
  center: { lat: number; lng: number };
  radiusKm: number;
  points: MapPoint[];
  height?: string;
}) {
  const creatorIcon = L.divIcon({
    className: "",
    html: '<div style="width:26px;height:26px;border-radius:9999px;background:#1d4ed8;border:3px solid white;box-shadow:0 2px 8px rgba(15,23,42,.35);display:flex;align-items:center;justify-content:center;color:white;font-size:12px;">★</div>',
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
  const businessIcon = L.divIcon({
    className: "",
    html: '<div style="width:30px;height:30px;border-radius:9px;background:#0f172a;border:3px solid white;box-shadow:0 2px 8px rgba(15,23,42,.35);display:flex;align-items:center;justify-content:center;color:white;font-size:13px;">⌂</div>',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={13}
      style={{ height, width: "100%" }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle
        center={[center.lat, center.lng]}
        radius={radiusKm * 1000}
        pathOptions={{ color: "#2563eb", fillColor: "#3b82f6", fillOpacity: 0.08, weight: 1.5 }}
      />
      {points.map((point) => (
        <Marker
          key={point.id}
          position={[point.lat, point.lng]}
          icon={point.isBusiness ? businessIcon : creatorIcon}
        >
          <Popup>
            <div style={{ minWidth: 140 }}>
              <strong>{point.name}</strong>
              {point.subtitle ? <p style={{ margin: "4px 0 0" }}>{point.subtitle}</p> : null}
              {point.href ? (
                <a href={point.href} style={{ color: "#1d4ed8" }}>
                  View profile →
                </a>
              ) : null}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}