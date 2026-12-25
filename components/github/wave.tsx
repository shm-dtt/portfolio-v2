"use client";

import { useEffect, useRef, useState } from "react";
import {
  fmtDate,
  monthTicks,
  toWeeks,
  type Day,
} from "@/lib/github-contributions";

export default function Wave({
  days,
  height,
  width,
}: {
  days: Day[];
  height?: number;
  /** Known container width, so the first frame is drawn at the right size. */
  width?: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [w, setW] = useState(() => (width ? Math.max(Math.round(width), 200) : 520));
  const box = useRef<HTMLDivElement>(null);

  // Render at the real pixel width so text/stroke sizes stay constant
  // instead of shrinking with a scaled viewBox on small screens.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => setW(Math.max(Math.round(el.clientWidth), 200));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // On touch, keep the tooltip after lift; dismiss when tapping elsewhere.
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !box.current?.contains(e.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const weeks = toWeeks(days);
  const vals = weeks.map((w) => w.sum);
  const max = Math.max(...vals, 1);

  const narrow = w < 480;
  // `height` (total, incl. the 20px month axis) lets the parent pin the size.
  const h = height ? Math.max(height - 20, 60) : Math.round(Math.min(Math.max(w * 0.36, 140), 200));
  const pad = 18;
  const fs = 10;
  const step = w / (vals.length - 1);
  // sqrt scale keeps one huge week from flattening everything else
  const y = (v: number) => pad + (1 - Math.sqrt(v / max)) * (h - pad);
  const pts = vals.map((v, i) => [i * step, y(v)] as const);
  const clamp = (n: number) => Math.min(Math.max(n, pad), h);

  const smooth = (p: (readonly [number, number])[]) => {
    let out = `M ${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] ?? p[i];
      const p1 = p[i];
      const p2 = p[i + 1];
      const p3 = p[i + 2] ?? p2;
      out += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${clamp(p1[1] + (p2[1] - p0[1]) / 6)}, ${
        p2[0] - (p3[0] - p1[0]) / 6
      } ${clamp(p2[1] - (p3[1] - p1[1]) / 6)}, ${p2[0]} ${p2[1]}`;
    }
    return out;
  };
  const d = smooth(pts);
  // 4-week trailing average (this week + the 3 before): the pace behind the spiky weeks.
  const avg = vals.map((_, i) => {
    const part = vals.slice(Math.max(0, i - 3), i + 1);
    return part.reduce((a, b) => a + b, 0) / part.length;
  });
  const trend = smooth(avg.map((v, i) => [i * step, y(v)] as const));
  const peak = vals.indexOf(max);
  const [px, py] = pts[peak];
  const peakAnchor = px < 44 ? "start" : px > w - 44 ? "end" : "middle";
  const [lx, ly] = pts[pts.length - 1];
  const area = `${d} L ${w} ${h} L 0 ${h} Z`;
  // Background grid: evenly spaced guides, labelled with the weekly count at
  // each height. The scale is sqrt, so the labels grow quadratically.
  const guides = [0.25, 0.5, 0.75, 1].map((f) => ({
    y: Math.round(pad + (1 - f) * (h - pad)) + 0.5,
    label: Math.round(max * f * f),
  }));
  const minGap = 38;
  const ticks: ReturnType<typeof monthTicks> = [];
  for (const t of monthTicks(weeks)) {
    const x = t.i * step;
    const lastX = ticks.length ? ticks[ticks.length - 1].i * step : -Infinity;
    if (x > w - 24 || x - lastX < minGap) continue;
    ticks.push(t);
  }

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * w;
    setActive(Math.min(Math.max(Math.round(x / step), 0), vals.length - 1));
  };

  const a = active !== null ? weeks[active] : null;
  const leftPct = active !== null ? (active * step) / w : 0;

  return (
    <div ref={box} className="relative">
      <svg
        viewBox={`0 0 ${w} ${h + 20}`}
        className="block w-full h-auto touch-pan-y"
        role="img"
        aria-label="Weekly contribution curve"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={(e) => {
          // touch fires pointerleave right after lift, which would hide the tooltip instantly
          if (e.pointerType === "mouse") setActive(null);
        }}
      >
        <defs>
          <linearGradient id="wave-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--color-blue-500)", stopOpacity: 0.35 }} />
            <stop offset="100%" style={{ stopColor: "var(--color-blue-500)", stopOpacity: 0.03 }} />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#wave-fill)" className="wave-area" />
        {/* Grid over the fill (so it shows through under the curve), below the line. */}
        <g aria-hidden className="stroke-neutral-300" strokeWidth={1} strokeDasharray="2 4">
          {guides.map((g) => (
            <line key={g.y} x1={0} x2={w} y1={g.y} y2={g.y} />
          ))}
          {ticks.map((t) => (
            <line key={`v-${t.i}`} x1={Math.round(t.i * step) + 0.5} x2={Math.round(t.i * step) + 0.5} y1={pad} y2={h} />
          ))}
        </g>
        {guides.map((g) => (
          <text
            key={`l-${g.y}`}
            aria-hidden
            x={4}
            y={g.y - 4}
            fontSize={9}
            // Halo in the tile colour keeps the label readable over the curve.
            className="fill-neutral-400 stroke-white tabular-nums [paint-order:stroke]"
            strokeWidth={3}
            strokeLinejoin="round"
          >
            {g.label}
          </text>
        ))}
        <path
          d={trend}
          fill="none"
          className="stroke-neutral-900/50"
          strokeWidth={1}
          strokeDasharray="1 3"
          strokeLinecap="round"
          aria-hidden
        />
        <path
          d={d}
          fill="none"
          pathLength={1}
          className="wave-line stroke-blue-600"
          strokeWidth={narrow ? 1.5 : 2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <g pointerEvents="none" aria-hidden className="wave-extras">
          {/* busiest week */}
          <line x1={px} x2={px} y1={py - 6} y2={py} className="stroke-blue-600" strokeWidth={1} />
          <circle cx={px} cy={py} r={3} className="fill-white stroke-blue-600" strokeWidth={1.5} />
          <text
            x={px}
            y={py - 9}
            fontSize={9}
            textAnchor={peakAnchor}
            className="fill-blue-700 stroke-white tabular-nums [paint-order:stroke]"
            strokeWidth={3}
            strokeLinejoin="round"
          >
            {`peak · ${vals[peak]}`}
          </text>
          {/* this week, pulsing */}
          <circle cx={lx} cy={ly} r={3} className="wave-ping fill-blue-600" />
          <circle cx={lx} cy={ly} r={3} className="fill-blue-600 stroke-white" strokeWidth={1.5} />
        </g>
        <line x1={0} x2={w} y1={h + 0.5} y2={h + 0.5} className="stroke-neutral-300" />
        {ticks.map((t) => (
          <text key={`${t.i}-${t.text}`} x={t.i * step} y={h + 15} fontSize={fs} className="fill-neutral-500">
            {t.text}
          </text>
        ))}
        {active !== null && (
          <g pointerEvents="none">
            <line x1={pts[active][0]} x2={pts[active][0]} y1={0} y2={h} className="stroke-neutral-900" strokeWidth={0.75} />
            <circle cx={pts[active][0]} cy={pts[active][1]} r={3.5} className="fill-blue-600 stroke-white" strokeWidth={1.5} />
          </g>
        )}
      </svg>

      {a && (
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 z-10 whitespace-nowrap border border-neutral-200 bg-white px-2.5 py-1.5 text-xs shadow-sm"
          style={{
            left: `${leftPct * 100}%`,
            transform: `translateX(${leftPct > 0.75 ? "calc(-100% - 8px)" : "8px"})`,
          }}
        >
          <div className="font-display text-base leading-none text-neutral-900 tabular-nums">
            {a.sum} <span className="font-sans text-xs text-neutral-500">contribution{a.sum === 1 ? "" : "s"}</span>
          </div>
          <div className="mt-1 text-neutral-500">
            {fmtDate(a.start)} – {fmtDate(a.days[a.days.length - 1].date)}
          </div>
        </div>
      )}
    </div>
  );
}
