"use client";

import dynamic from "next/dynamic";
import type { MapLead } from "./lead-map";

// `ssr: false` is only allowed inside a Client Component, hence this tiny
// wrapper. The map bundle (Leaflet ~40 KB) also loads only on this page.
const LeadMap = dynamic(() => import("./lead-map"), {
  ssr: false,
  loading: () => <div className="h-[65vh] min-h-96 animate-pulse rounded-2xl bg-stone-200" />,
});

export function LeadMapLoader(props: { leads: MapLead[]; openLabel: string; label: string }) {
  return <LeadMap {...props} />;
}
