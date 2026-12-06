import { notFound } from "next/navigation";

// Any unknown path under a locale (/nl/whatever) lands here and triggers
// the localized not-found page instead of Next's generic one.
export default function CatchAllPage() {
  notFound();
}
