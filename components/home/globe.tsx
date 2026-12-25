"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { Theme } from "@/lib/theme";

type RGB = [number, number, number];

// Colours as 0–1 RGB, matching the site's palette in each theme (globals.css):
// the same roles in both (canvas surface, grey land, blue-600 marker),
// so the night globe is the day one in the dark theme's slate-and-blue.
const PALETTE: Record<Theme, { surface: RGB; land: RGB; marker: RGB; size: number; pulse: number }> = {
  light: {
    surface: [0.969, 0.969, 0.969], // canvas #f7f7f7
    land: [0.639, 0.639, 0.639], // neutral-400
    marker: [0.145, 0.388, 0.922], // blue-600
    size: 0.06,
    pulse: 0.02,
  },
  dark: {
    surface: [0.043, 0.051, 0.071], // canvas #0b0d12
    land: [0.541, 0.569, 0.627], // dark-theme neutral-500 #8a91a0 (one step up: dots read dimmer on dark)
    // Brighter, near-white sky blue, bigger, and a deeper pulse: the
    // slate-blue marker sank into the dark surface.
    marker: [0.55, 0.9, 1],
    size: 0.09,
    pulse: 0.04,
  },
};

/** A full turn when the theme is switched from the globe. */
const SPIN_MS = 1200;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

// Zoom: the globe is drawn this much larger than the canvas, so the canvas
// shows a close-up around the location instead of the whole sphere.
const ZOOM = 1.35;

const deg = (d: number) => (d * Math.PI) / 180;

type Instance = {
  key: string;
  canvas: HTMLCanvasElement;
  /** What gets moved between mounts: cobe's own wrapper around the canvas. */
  node: HTMLElement;
  play: () => void;
  pause: () => void;
  resize: () => void;
  setTheme: (theme: Theme) => void;
  spin: () => void;
};

/**
 * One globe per page load, shared by every mount. Navigating away from the
 * home page and back would otherwise destroy the WebGL context and rebuild the
 * whole dotted map (with a fade-in) each time; instead the live canvas is
 * detached on unmount and re-attached, already drawn, on the next mount.
 */
let instance: Instance | null = null;
let pending: Promise<Instance | null> | null = null;

function createInstance(
  host: HTMLElement,
  [lat, lng]: [number, number],
  key: string,
): Promise<Instance | null> {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "display:block;width:100%;height:100%;opacity:0;transition:opacity 1s";
  // Needs to be in the DOM to have a size when cobe reads it.
  host.appendChild(canvas);

  // Longitude/latitude to the rotation that brings that point to the front.
  const phi = Math.PI * 1.5 - deg(lng);
  const theta = deg(lat);
  const marker: [number, number] = [lat, lng];
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colors = PALETTE[currentTheme()];

  return import("cobe").then(({ default: createGlobe }) => {
    let size = canvas.offsetWidth;
    let look = colors;
    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      width: size,
      height: size,
      phi,
      theta,
      shading: 0,
      dark: 0,
      diffuse: 1,
      baseColor: colors.surface,
      mapColor: colors.land,
      scale: ZOOM,
      // Denser dots, since the zoom spreads them out: enough for coastlines
      // to read.
      mapSamples: 36000,
      mapBrightness: 4,
      mapFade: 0.35,
      glowColor: [1, 1, 1],
      markerColor: colors.marker,
      markerElevation: 0,
      markers: [{ location: marker, size: colors.size }],
    });
    canvas.style.opacity = "1";
    // cobe wraps the canvas in a 100%-sized div of its own; that wrapper, not
    // the bare canvas, is what has to move, or it's left behind as an empty
    // box that pushes the canvas out of place.
    const node = canvas.parentElement ?? canvas;

    const setTheme = (theme: Theme) => {
      const c = PALETTE[theme];
      look = c;
      globe.update({ baseColor: c.surface, mapColor: c.land, markerColor: c.marker });
    };
    // Follow the attribute the page's CSS reads, not React's copy of the
    // theme state: the two can briefly disagree, and the globe must match the
    // colours actually on screen. Lives as long as the (single) instance.
    new MutationObserver(() => setTheme(currentTheme())).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Sway gently either side of the location (a little, so it stays
    // centred) while the marker pulses. The clock is shared across mounts,
    // so coming back to the page continues the motion instead of jumping.
    let frame = 0;
    let spinStart = -Infinity;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const turn = easeInOut(Math.min(1, (now - spinStart) / SPIN_MS)) * Math.PI * 2;
      globe.update({
        phi: phi + Math.sin(t * 0.3) * 0.15 + turn,
        markers: [{ location: marker, size: look.size + Math.sin(t * 2.5) * look.pulse }],
      });
      frame = requestAnimationFrame(tick);
    };

    return {
      key,
      canvas,
      node,
      play: () => {
        if (!still && !frame) frame = requestAnimationFrame(tick);
      },
      pause: () => {
        cancelAnimationFrame(frame);
        frame = 0;
      },
      // Keep the drawing buffer matched to the canvas's CSS size (ignoring the
      // zero size it has while detached).
      resize: () => {
        const w = canvas.offsetWidth;
        if (!w || w === size) return;
        size = w;
        globe.update({ width: size, height: size });
      },
      setTheme,
      // Turn once around (the sway and pulse carry on underneath). Skipped
      // with reduced motion, where there is no animation loop.
      spin: () => {
        if (still) return;
        spinStart = performance.now();
      },
    };
  });
}

/** Spin the live globe a full turn (used when it switches the theme). */
export function spinGlobe() {
  instance?.spin();
}

/**
 * Dotted globe (cobe, WebGL) turned to face `location`, with a pulsing marker
 * on it. Decorative only.
 *
 * Kept cheap:
 * - cobe (~7 KB gzipped) is imported after hydration, in its own chunk, so it
 *   never delays the first paint; the canvas fades in once it's drawn (only
 *   the first time; later mounts reuse the same drawn canvas).
 * - cobe only draws when told to, so the animation loop is ours: it runs only
 *   while the globe is on screen (and the browser pauses it in hidden tabs).
 * - With reduced motion, it draws one still frame and never animates.
 * - Without WebGL, cobe draws nothing and the canvas stays empty.
 * - Its colours follow <html data-theme>, the same attribute the page's CSS
 *   uses (see lib/theme.ts), so the two can't drift apart.
 */
export default function Globe({
  location,
  className,
}: {
  location: [number, number];
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [lat, lng] = location;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const key = `${lat},${lng}`;

    let cancelled = false;
    let detach = () => {};

    const attach = (g: Instance | null) => {
      if (cancelled || !g) return;
      if (g.node.parentNode !== host) host.appendChild(g.node);
      g.resize();
      // The theme may have changed while the globe was off the page.
      g.setTheme(currentTheme());

      const visibility = new IntersectionObserver(([entry]) =>
        entry.isIntersecting ? g.play() : g.pause(),
      );
      visibility.observe(g.canvas);
      const resize = new ResizeObserver(g.resize);
      resize.observe(g.canvas);

      detach = () => {
        g.pause();
        visibility.disconnect();
        resize.disconnect();
        g.node.remove();
      };
    };

    if (instance?.key === key) {
      attach(instance);
    } else {
      // First mount (or a different location): build it once, and let any
      // mount that arrives while it's loading wait for the same build.
      if (!pending || instance) {
        instance?.node.remove();
        instance = null;
        pending = createInstance(host, [lat, lng], key).then((g) => {
          instance = g;
          return g;
        });
      }
      pending.then(attach);
    }

    return () => {
      cancelled = true;
      detach();
    };
  }, [lat, lng]);

  return (
    <div
      ref={hostRef}
      className={cn(
        // Round, soft edge: the zoomed globe overflows the canvas, so without
        // this the canvas would cut it off square.
        "aspect-square [mask-image:radial-gradient(circle_closest-side,black_35%,transparent_90%)]",
        className,
      )}
    />
  );
}
