"use client";

import { useState } from "react";
import {
  fmtDate,
  monthTicks,
  toWeeks,
  type Day,
} from "@/lib/github-contributions";

export default function Wave({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);

  const weeks = toWeeks(days);
  const vals = weeks.map((w) => w.sum);
  const max = Math.max(...vals, 1);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;

  const w = 520;
  const h = 100;
  const pad = 14;
  const step = w / (vals.length - 1);
  const y = (v: number) => pad + (1 - v / max) * (h - pad);
  const pts = vals.map((v, i) => [i * step, y(v)] as const);
  const clamp = (n: number) => Math.min(Math.max(n, pad), h);

  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${clamp(p1[1] + (p2[1] - p0[1]) / 6)}, ${
      p2[0] - (p3[0] - p1[0]) / 6
    } ${clamp(p2[1] - (p3[1] - p1[1]) / 6)}, ${p2[0]} ${p2[1]}`;
  }
  const area = `${d} L ${w} ${h} L 0 ${h} Z`;
  const ticks = monthTicks(weeks);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * w;
    setActive(Math.min(Math.max(Math.round(x / step), 0), vals.length - 1));
  };

  const a = active !== null ? weeks[active] : null;
  const leftPct = active !== null ? (active * step) / w : 0;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${w} ${h + 18}`}
        className="block w-full h-auto touch-pan-y"
        role="img"
        aria-label="Weekly contribution curve"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setActive(null)}
      >
        <path d={area} className="fill-blue-100" />
        <line x1={0} x2={w} y1={y(avg)} y2={y(avg)} className="stroke-neutral-400" strokeWidth={0.75} strokeDasharray="3 3" />
        <text x={w} y={y(avg) - 3} textAnchor="end" fontSize={8} className="fill-neutral-500">
          avg {avg.toFixed(1)}/wk
        </text>
        <path d={d} fill="none" className="stroke-blue-600" strokeWidth={1.5} />
        <line x1={0} x2={w} y1={h + 0.5} y2={h + 0.5} className="stroke-neutral-300" />
        {ticks.map((t) => (
          <text key={`${t.i}-${t.text}`} x={t.i * step} y={h + 12} fontSize={8} className="fill-neutral-500">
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
