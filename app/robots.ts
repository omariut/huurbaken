import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Admin is behind auth anyway; this just keeps crawlers out.
      disallow: ["/nl/admin", "/en/admin", "/nl/styleguide", "/en/styleguide"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl()).toString(),
  };
}
