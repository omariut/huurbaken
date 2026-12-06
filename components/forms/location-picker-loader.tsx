"use client";

import dynamic from "next/dynamic";

// The map (and Leaflet) loads only when the Location step is shown.
export const LocationPickerLoader = dynamic(() => import("./location-picker"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-stone-200 sm:h-72" />,
});
