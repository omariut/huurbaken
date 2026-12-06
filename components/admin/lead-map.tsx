"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LeadStatus } from "@/lib/lead-options";

export type MapLead = {
  id: string;
  name: string;
  subtitle: string;
  statusLabel: string;
  status: LeadStatus;
  lat: number;
  lng: number;
  href: string;
};

// Brand tokens as hex: Leaflet draws SVG markers outside Tailwind.
const statusColor: Record<LeadStatus, string> = {
  new: "#F2A93B",
  contacted: "#1C4058",
  viewing: "#B5523B",
  offer: "#0F2A3D",
  bought: "#2F7D5B",
  lost: "#4A5A67",
};

// Popups are plain DOM outside React. Building them with textContent
// (instead of HTML strings) means lead data can never inject markup.
function popupContent(lead: MapLead, openLabel: string) {
  const root = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = lead.name;
  const meta = document.createElement("div");
  meta.textContent = `${lead.subtitle} · ${lead.statusLabel}`;
  meta.style.margin = "2px 0 6px";
  const link = document.createElement("a");
  link.href = lead.href;
  link.textContent = openLabel;
  root.append(name, meta, link);
  return root;
}

// Leaflet touches `window` on import, so this module is only ever loaded
// in the browser (next/dynamic with ssr: false in LeadMapLoader).
export default function LeadMap({ leads, openLabel, label }: { leads: MapLead[]; openLabel: string; label: string }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;
    const map = L.map(container.current, { scrollWheelZoom: false }).setView([51.8, 8], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      // OpenStreetMap's tile usage policy requires visible attribution.
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const markers = leads.map((lead) =>
      L.circleMarker([lead.lat, lead.lng], {
        radius: 8,
        color: "#ffffff",
        weight: 2,
        fillColor: statusColor[lead.status],
        fillOpacity: 0.95,
      })
        .bindPopup(() => popupContent(lead, openLabel))
        .bindTooltip(lead.name)
        .addTo(map),
    );
    if (markers.length) map.fitBounds(L.featureGroup(markers).getBounds().pad(0.15));

    return () => {
      map.remove(); // free listeners/DOM when navigating away
    };
  }, [leads, openLabel]);

  return <div ref={container} role="region" aria-label={label} className="h-[65vh] min-h-96 w-full rounded-2xl border border-stone-200 [&_.leaflet-container]:font-sans" />;
}
