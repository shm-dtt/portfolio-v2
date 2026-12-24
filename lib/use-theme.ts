"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Data } from "@/lib/site-config";
import { isNight, THEME_COOKIE, THEME_COOKIE_MAX_AGE, type Theme } from "@/lib/theme";

/**
 * Client side of lib/theme.ts. The pre-paint script has already set
 * <html data-theme>; this keeps it in step with the sky while the page is
 * open, applies the globe's manual switch, and lets components read the
 * current state. The manual choice is kept in a cookie for a day, so it
 * survives reloads; when the cookie expires (even with the page open) the
 * site goes back to following the sky.
 */

export type ThemeState = {
  theme: Theme;
  /** Whether it's night over Data.coordinates right now. */
  night: boolean;
  /** True while the globe's manual switch overrides the sky. */
  manual: boolean;
};

const [LAT, LNG] = Data.coordinates;
const listeners = new Set<() => void>();
let state: ThemeState | null = null;

const COOKIE_RE = new RegExp(`(?:^|; )${THEME_COOKIE}=(light|dark)(?:;|$)`);

/** Manual choice from the globe, if its cookie hasn't expired yet. */
function readOverride(): Theme | null {
  return (document.cookie.match(COOKIE_RE)?.[1] as Theme | undefined) ?? null;
}

/** Remember a manual choice for a day, or forget it (null). */
function writeOverride(theme: Theme | null) {
  const maxAge = theme ? THEME_COOKIE_MAX_AGE : 0;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${THEME_COOKIE}=${theme ?? ""}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
}

function compute(): ThemeState {
  const night = isNight(LAT, LNG, Date.now());
  const override = readOverride();
  const theme = override ?? (night ? "dark" : "light");
  return { theme, night, manual: override !== null };
}

/**
 * Swap the colors in one frame: without this, every element with a
 * transition-colors class would fade on its own schedule.
 */
function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (root.dataset.theme === theme) return;
  root.classList.add("theme-switching");
  root.dataset.theme = theme;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.classList.remove("theme-switching")),
  );
}

function refresh() {
  const next = compute();
  applyTheme(next.theme);
  const prev = state;
  if (prev && prev.theme === next.theme && prev.night === next.night && prev.manual === next.manual) {
    return;
  }
  state = next;
  listeners.forEach((l) => l());
}

let stopTicker = () => {};

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    // Follow sunrise / sunset while the page is open, and catch up straight
    // away when a backgrounded tab (whose timers were throttled) comes back.
    const id = setInterval(refresh, 60_000);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    stopTicker = () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopTicker();
  };
}

function getSnapshot() {
  return (state ??= compute());
}

/** Unknown on the server (it depends on the visitor's clock and storage). */
const getServerSnapshot = () => null;

/** Current theme state; null during server render and hydration. */
export function useTheme(): ThemeState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Flip to the other theme. With `origin` (viewport coordinates), the new
 * theme is revealed by a circle growing from that point, like the line
 * between day and night sweeping across the page.
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const current = getSnapshot();
  const theme: Theme = current.theme === "dark" ? "light" : "dark";
  const commit = () => {
    // Switching back to what the sky says is just following the sky again.
    writeOverride(theme === (current.night ? "dark" : "light") ? null : theme);
    flushSync(refresh);
  };

  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!origin || still || typeof document.startViewTransition !== "function") {
    commit();
    return;
  }

  const { x, y } = origin;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add("theme-sweep");
  const transition = document.startViewTransition(commit);
  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 900,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
  transition.finished.finally(() => root.classList.remove("theme-sweep"));
}
