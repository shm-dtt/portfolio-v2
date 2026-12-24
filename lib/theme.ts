/**
 * Light / dark theme that follows the sky over Data.coordinates: the site is
 * dark while the sun is down there. Clicking the Based in globe switches it
 * (see lib/use-theme.ts), and that choice is kept in a cookie for a day
 * (THEME_COOKIE_MAX_AGE), across reloads; once it expires the site goes back
 * to following the sky.
 *
 * `isNight` is inlined into a pre-paint <script> in the root layout via
 * Function.prototype.toString, so it must stay self-contained: no imports, no
 * outside helpers, nothing that compiles to a helper call.
 */

export type Theme = "light" | "dark";

/** Cookie holding a manual choice from the globe: "light" or "dark". */
export const THEME_COOKIE = "theme";
/** How long a manual choice lasts, in seconds (one day). */
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24;

/**
 * Whether the sun is below the horizon at [lat, lng] at `ms` (epoch millis).
 * Low-precision solar position (accurate to a minute or two at sunrise and
 * sunset), with the usual -0.833° for refraction and the sun's radius.
 */
export function isNight(lat: number, lng: number, ms: number): boolean {
  const rad = Math.PI / 180;
  const d = ms / 864e5 - 10957.5; // days since J2000.0 (2000-01-01 12:00 UTC)
  const g = (357.529 + 0.98560028 * d) * rad; // mean anomaly
  const L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad; // ecliptic longitude
  const e = (23.439 - 3.6e-7 * d) * rad; // obliquity of the ecliptic
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const ha = (280.46061837 + 360.98564736629 * d + lng) * rad - ra; // local hour angle
  const alt = Math.asin(
    Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha),
  );
  return alt < -0.833 * rad;
}

/**
 * Runs in <head> before first paint, so the page never flashes the wrong theme.
 * A manual choice still in its cookie wins; otherwise follow the sky.
 */
export function themeScript(lat: number, lng: number) {
  return `document.documentElement.dataset.theme=(document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark)(?:;|$)/)||[])[1]||((${isNight})(${lat},${lng},Date.now())?"dark":"light")`;
}
