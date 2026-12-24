import { type NextRequest } from "next/server";
import { getFavicon } from "@/lib/project-icons";
import { projects } from "@/lib/site-config";

/**
 * Serves a project's favicon from our own domain, e.g.
 * /api/favicon?url=https%3A%2F%2Fbillmint.vercel.app%2F
 *
 * Only links listed in siteConfig are accepted, so this can't be used as an
 * open proxy. The icon is fetched once and kept in Next's data cache (see
 * getFavicon); browsers and the CDN then cache the response for a day and may
 * keep serving it for a week while it refreshes in the background.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");
  if (!url || !projects.some((p) => p.link === url)) {
    return new Response("Unknown link", { status: 404 });
  }

  const icon = await getFavicon(url);
  if (!icon) {
    // Short cache, so a site that was briefly down gets retried soon.
    return new Response("No icon", { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  }

  return new Response(new Uint8Array(icon.bytes), {
    headers: {
      "Content-Type": icon.type,
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
      // Icons are untrusted third-party files; an SVG must never run script here.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
