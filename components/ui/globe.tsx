"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Colours as 0–1 RGB, matching the site's Tailwind palette.
const SURFACE: [number, number, number] = [0.969, 0.969, 0.969]; // #f7f7f7
const LAND: [number, number, number] = [0.639, 0.639, 0.639]; // neutral-400
const MARKER: [number, number, number] = [0.145, 0.388, 0.922]; // blue-600

// Zoom: the globe is drawn this much larger than the canvas, so the canvas
// shows a close-up around the location instead of the whole sphere.
const ZOOM = 1.35;

const deg = (d: number) => (d * Math.PI) / 180;

/**
 * Dotted globe (cobe, WebGL) turned to face `location`, with a pulsing marker
 * on it. Decorative only.
 *
 * Kept cheap:
 * - cobe (~7 KB gzipped) is imported after hydration, in its own chunk, so it
 *   never delays the first paint; the canvas fades in once it's drawn.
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState(false);
  const [lat, lng] = location;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Longitude/latitude to the rotation that brings that point to the front.
    const phi = Math.PI * 1.5 - deg(lng);
    const theta = deg(lat);
    const marker: [number, number] = [lat, lng];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cancelled = false;
    let teardown = () => {};

    import("cobe").then(({ default: createGlobe }) => {
      if (cancelled) return;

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
      setShown(true);

      // Sway gently either side of the location (a little, so it stays
      // centred) while the marker pulses.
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
      const play = () => {
        if (!frame) frame = requestAnimationFrame(tick);
      };
      const pause = () => {
        cancelAnimationFrame(frame);
        frame = 0;
      };

      const visibility = new IntersectionObserver(([entry]) =>
        entry.isIntersecting && !still ? play() : pause(),
      );
      visibility.observe(canvas);

      // Keep the drawing buffer matched to the canvas's CSS size.
      const resize = new ResizeObserver(() => {
        if (canvas.offsetWidth === size) return;
        size = canvas.offsetWidth;
        globe.update({ width: size, height: size });
      });
      resize.observe(canvas);

      teardown = () => {
        pause();
        visibility.disconnect();
        resize.disconnect();
        globe.destroy();
      };
    });

    return () => {
      cancelled = true;
      teardown();
    };
  }, [lat, lng]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn(
        // Round, soft edge: the zoomed globe overflows the canvas, so without
        // this the canvas would cut it off square.
        "aspect-square transition-opacity duration-1000 [mask-image:radial-gradient(circle_closest-side,black_35%,transparent_90%)]",
        shown ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
