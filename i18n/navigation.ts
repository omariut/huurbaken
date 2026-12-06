import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware replacements for next/link and next/navigation.
// Use these instead of the Next.js originals anywhere in the site.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
