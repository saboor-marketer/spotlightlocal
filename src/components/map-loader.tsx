"use client";

import dynamic from "next/dynamic";
import type { MapPoint } from "@/components/map-inner";

const MapInner = dynamic(() => import("@/components/map-inner"), { ssr: false });

export function MapView(props: {
  center: { lat: number; lng: number };
  radiusKm: number;
  points: MapPoint[];
  height?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200">
      <MapInner {...props} />
    </div>
  );
}

export type { MapPoint };