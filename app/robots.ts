import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Don't disallow /api/ — social crawlers need /api/og for link previews.
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
