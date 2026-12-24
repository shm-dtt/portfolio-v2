"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { fmtDay, monthLabel, type Cell } from "@/lib/github-contributions";

/** Sequential blue ramp, GitHub's 0-4 levels. Empty days stay neutral. */
export const LEVEL = ["bg-neutral-100", "bg-blue-200", "bg-blue-400", "bg-blue-600", "bg-blue-800"];

const ROWS = 7;

// Module state survives client-side navigation (and switching to the graph and
// back), so the pop-in plays once per page load rather than on every mount.
let introPlayed = false;

export default function Heatmap({
  /** Visible week columns (see toMatrix), oldest first. */
  cols,
}: {
  cols: (Cell | null)[][];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  // Remounts after the intro go straight to "done". On first hydration this is
  // still false, so the client matches the server render.
  const [phase, setPhase] = useState<"ssr" | "armed" | "intro" | "done">(() =>
    introPlayed ? "done" : "ssr",
  );
  const box = useRef<HTMLDivElement>(null);

  // Flat lookups: day index -> [col,row] and back.
  const pos = new Map<number, [number, number]>();
  cols.forEach((col, c) => col.forEach((cell, r) => cell && pos.set(cell.i, [c, r])));
  const cellAt = (i: number) => {
    const p = pos.get(i);
    return p ? cols[p[0]][p[1]] : null;
  };
  const first = cols[0]?.find(Boolean)?.i ?? 0;
  const last = cols[cols.length - 1]?.findLast(Boolean)?.i ?? 0;

  // Cells pop in once per page load, the first time the tile scrolls into view.
  useEffect(() => {
    if (introPlayed) return;
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      return;
    }
    setPhase("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        introPlayed = true;
        setPhase("intro");
        setTimeout(() => setPhase("done"), 1100);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const indexFromPoint = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-i]");
    return el && box.current?.contains(el) ? Number(el.dataset.i) : null;
  };

  // Tapping a day shows its tooltip (touch has no hover).
  const onPointerDown = (e: React.PointerEvent) => {
    const i = indexFromPoint(e.clientX, e.clientY);
    if (i !== null) setHover(i);
  };

  // Touch: dismiss the tooltip when tapping elsewhere.
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !box.current?.contains(e.target as Node)) setHover(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };
    if (e.key in step) {
      e.preventDefault();
      const from = cursor ?? last;
      setCursor(Math.min(Math.max(from + step[e.key], first), last));
    }
  };

  // Month labels at the first column whose week starts a new month.
  const ticks: { c: number; text: string }[] = [];
  cols.forEach((col, c) => {
    const top = col.find(Boolean);
    if (!top) return;
    const prev = cols[c - 1]?.find(Boolean);
    const m = monthLabel(top.day.date);
    if (prev && monthLabel(prev.day.date) === m) return;
    if (ticks.length && c - ticks[ticks.length - 1].c < 3) return;
    if (c > cols.length - 2) return;
    ticks.push({ c, text: m });
  });

  const shown = hover ?? cursor;
  const tip = shown !== null ? cellAt(shown) : null;
  const tipPos = shown !== null ? pos.get(shown) : undefined;
  const tipX = tipPos ? (tipPos[0] + 0.5) / cols.length : 0;

  return (
    <div className="select-none">
      <div className="relative mb-1.5 h-4 text-[10px] text-neutral-500" aria-hidden>
        {ticks.map((t) => (
          <span key={t.c} className="absolute" style={{ left: `${(t.c / cols.length) * 100}%` }}>
            {t.text}
          </span>
        ))}
      </div>

      <div
        ref={box}
        role="grid"
        aria-label="Daily contributions. Use arrow keys to move between days."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onBlur={() => setCursor(null)}
        onPointerDown={onPointerDown}
        onPointerMove={(e) => e.pointerType === "mouse" && setHover(indexFromPoint(e.clientX, e.clientY))}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
        className="relative touch-pan-y outline-offset-4"
      >
        <div
          className="grid gap-[3px]"
          style={{
            gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${ROWS}, auto)`,
            gridAutoFlow: "column",
          }}
        >
          {cols.map((col, c) =>
            col.map((cell, r) => {
              if (!cell) return <span key={`${c}-${r}`} className="aspect-square" />;
              return (
                <span
                  key={`${c}-${r}`}
                  data-i={cell.i}
                  className={cn(
                    "aspect-square transition-shadow duration-200",
                    LEVEL[cell.day.level],
                    shown === cell.i && "shadow-[0_0_0_1.5px_var(--color-neutral-900)]",
                    phase === "armed" && "opacity-0",
                    phase === "intro" && "contrib-pop",
                  )}
                  style={phase === "intro" ? { animationDelay: `${c * 9 + r * 28}ms` } : undefined}
                />
              );
            }),
          )}
        </div>

        {tip && tipPos && (
          <div
            aria-hidden
            className="pointer-events-none absolute z-10 whitespace-nowrap border border-neutral-200 bg-white px-2.5 py-1.5 text-xs shadow-sm"
            style={{
              left: `${tipX * 100}%`,
              top: `${(tipPos[1] / ROWS) * 100}%`,
              transform: `translate(${tipX > 0.75 ? "calc(-100% - 10px)" : "10px"}, calc(-100% - 4px))`,
            }}
          >
            <div className="font-display text-base leading-none text-neutral-900 tabular-nums">
              {tip.day.count}{" "}
              <span className="font-sans text-xs text-neutral-500">
                contribution{tip.day.count === 1 ? "" : "s"}
              </span>
            </div>
            <div className="mt-1 text-neutral-500">{fmtDay(tip.day.date)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
