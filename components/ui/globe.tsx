"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// Colours as 0–1 RGB, matching the site's Tailwind palette.
const SURFACE: [number, number, number] = [0.969, 0.969, 0.969]; // #f7f7f7
const LAND: [number, number, number] = [0.639, 0.639, 0.639]; // neutral-400
const MARKER: [number, number, number] = [0.145, 0.388, 0.922]; // blue-600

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

  return import("cobe").then(({ default: createGlobe }) => {
    let size = canvas.offsetWidth;
    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      width: size,
      height: size,
      phi,
      theta,
      shading: 0,
      dark: 0,
      diffuse: 1,
      baseColor: SURFACE,
      mapColor: LAND,
      scale: ZOOM,
      // Denser dots, since the zoom spreads them out: enough for coastlines
      // to read.
      mapSamples: 36000,
      mapBrightness: 4,
      mapFade: 0.35,
      glowColor: [1, 1, 1],
      markerColor: MARKER,
      markerElevation: 0,
      markers: [{ location: marker, size: 0.06 }],
    });
    canvas.style.opacity = "1";
    // cobe wraps the canvas in a 100%-sized div of its own; that wrapper, not
    // the bare canvas, is what has to move, or it's left behind as an empty
    // box that pushes the canvas out of place.
    const node = canvas.parentElement ?? canvas;

    // Sway gently either side of the location (a little, so it stays
    // centred) while the marker pulses. The clock is shared across mounts,
    // so coming back to the page continues the motion instead of jumping.
    let frame = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      globe.update({
        phi: phi + Math.sin(t * 0.3) * 0.15,
        markers: [{ location: marker, size: 0.06 + Math.sin(t * 2.5) * 0.02 }],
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
    };
  });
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
