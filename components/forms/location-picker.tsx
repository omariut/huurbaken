"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type LatLng = { lat: number; lng: number };

type LocationPickerProps = {
  value: LatLng | null;
  /** Where to look when no pin is set (city centre or country centre). */
  center: [number, number];
  zoom: number;
  onChange: (value: LatLng | null) => void;
  label: string;
};

// A draggable divIcon instead of Leaflet's default image marker, whose
// image URLs break under bundlers.
const pinIcon = L.divIcon({
  className: "",
  html: '<span class="block size-6 rounded-full border-[3px] border-white bg-amber shadow-md ring-2 ring-navy"></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

// ~1 m precision is plenty and avoids storing noisy decimals.
const round = (n: number) => Math.round(n * 1e5) / 1e5;

// Loaded with next/dynamic (ssr: false): Leaflet needs `window`.
export default function LocationPicker({ value, center, zoom, onChange, label }: LocationPickerProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Create the map once.
  useEffect(() => {
    if (!container.current) return;
    const map = L.map(container.current, { scrollWheelZoom: false }).setView(
      value ? [value.lat, value.lng] : center,
      value ? 16 : zoom,
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    map.on("click", (e) => onChangeRef.current({ lat: round(e.latlng.lat), lng: round(e.latlng.lng) }));
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initial view only; later changes are handled by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the marker in sync with the form value.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!value) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }
    if (!markerRef.current) {
      markerRef.current = L.marker([value.lat, value.lng], { icon: pinIcon, draggable: true, keyboard: true })
        .on("dragend", (e) => {
          const p = (e.target as L.Marker).getLatLng();
          onChangeRef.current({ lat: round(p.lat), lng: round(p.lng) });
        })
        .addTo(map);
    } else {
      markerRef.current.setLatLng([value.lat, value.lng]);
    }
  }, [value]);

  // Follow the typed city/country while the owner hasn't placed a pin.
  useEffect(() => {
    if (!value) mapRef.current?.setView(center, zoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1], zoom]);

  return (
    <div
      ref={container}
      role="region"
      aria-label={label}
      className="h-64 w-full cursor-crosshair overflow-hidden rounded-xl border border-stone-200 sm:h-72"
    />
  );
}
