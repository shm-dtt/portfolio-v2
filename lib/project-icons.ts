const DAY = 60 * 60 * 24;

async function fetchWithTimeout(url: string, init?: RequestInit & { next?: { revalidate: number } }) {
  return fetch(url, {
    ...init,
    // Generous, so a free-tier host waking from sleep (e.g. Render) still answers.
    signal: AbortSignal.timeout(10_000),
    headers: { "User-Agent": "Mozilla/5.0 (compatible; portfolio-favicon-fetcher)" },
    next: { revalidate: DAY },
  });
}

function attr(tag: string, name: string) {
  return tag.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1];
}

/** Rank declared icons: SVG first, then the largest size; apple-touch-icon counts as 180. */
function score(tag: string) {
  if (/svg/i.test(attr(tag, "type") ?? "") || /\.svg(\?|$)/i.test(attr(tag, "href") ?? "")) return 10_000;
  const sizes = attr(tag, "sizes");
  if (sizes && sizes !== "any") return Math.max(...sizes.split(/\s+/).map((s) => parseInt(s, 10) || 0));
  return /apple-touch-icon/i.test(attr(tag, "rel") ?? "") ? 180 : 32;
}

/** Largest icon we'll embed; anything bigger is skipped rather than bloating the page. */
const MAX_BYTES = 64 * 1024;

export type Icon = { type: string; bytes: Buffer };

/**
 * Download an icon, or null if it isn't an image. The download sits in Next's
 * data cache for a day; when it goes stale Next refetches in the background
 * and keeps the old copy if that fails.
 */
async function download(url: string): Promise<Icon | null> {
  try {
    const res = await fetchWithTimeout(url);
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!res.ok || !type.startsWith("image/")) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MAX_BYTES) return null;
    return { type, bytes };
  } catch {
    return null;
  }
}

/**
 * The icon for any link, worked out from the page itself (nothing hard-coded):
 * 1. the best <link rel="icon" | "apple-touch-icon"> the page declares;
 * 2. otherwise /favicon.ico.
 * Returns the icon file itself (cached, see download), or null if nothing works.
 * Visitors get it from our own /api/favicon route (see faviconSrc), never from
 * the project's site, which may be asleep or slow.
 */
export async function getFavicon(link: string): Promise<Icon | null> {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }

  try {
    const res = await fetchWithTimeout(url.href);
    if (res.ok) {
      const html = await res.text();
      const head = html.slice(0, html.search(/<\/head>/i) + 1 || 50_000);
      const best = (head.match(/<link\b[^>]*>/gi) ?? [])
        .filter((tag) => /\b(icon|apple-touch-icon)\b/i.test(attr(tag, "rel") ?? "") && attr(tag, "href"))
        .sort((a, b) => score(b) - score(a))[0];
      if (best) {
        const icon = await download(new URL(attr(best, "href")!, res.url).href);
        if (icon) return icon;
      }
    }
  } catch {
    // fall through to /favicon.ico
  }

  return download(new URL("/favicon.ico", url).href);
}

/** Where the browser loads a link's icon from: our own cached route. */
export function faviconSrc(link: string) {
  return `/api/favicon?url=${encodeURIComponent(link)}`;
}
