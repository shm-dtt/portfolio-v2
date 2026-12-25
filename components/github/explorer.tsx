"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChartSpline, Grid3x3, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { TileHeading } from "@/components/ui/bento";
import { stats, toMatrix, type Day } from "@/lib/github-contributions";
import Heatmap, { LEVEL } from "@/components/github/heatmap";
import Wave from "@/components/github/wave";

const VIEWS: { id: "grid" | "graph"; label: string; Icon: LucideIcon }[] = [
  { id: "grid", label: "Daily grid", Icon: Grid3x3 },
  { id: "graph", label: "Weekly graph", Icon: ChartSpline },
];

// Smallest cell that's still comfortable to hover/tap; narrower screens show
// fewer (most recent) weeks instead of shrinking further.
const MIN_CELL = 10;
const GAP = 3;
// Heatmap's month-label row (16px) plus its 6px margin.
const LABEL_ROW = 22;

// Picked once per page load (random), then kept across client-side navigation.
let pickedView: "grid" | "graph" | null = null;

export default function Explorer({ days, total }: { days: Day[]; total: number }) {
  // The server can't know the random pick, so it renders the grid and the client
  // swaps before first paint (a layout effect avoids a visible flash on hydrate).
  const [view, setView] = useState<"grid" | "graph">(pickedView ?? "grid");
  useLayoutEffect(() => {
    if (pickedView) return;
    pickedView = Math.random() < 0.5 ? "grid" : "graph";
    if (pickedView !== "grid") setView(pickedView);
  }, []);
  const [width, setWidth] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const matrix = useMemo(() => toMatrix(days), [days]);
  const fit = width ? Math.floor((width + GAP) / (MIN_CELL + GAP)) : matrix.length;
  const shown = Math.min(matrix.length, fit);
  const cols = useMemo(() => matrix.slice(-shown), [matrix, shown]);
  // Same window for the wave: it covers exactly the weeks the grid shows.
  const visibleDays = useMemo(() => days.slice(cols[0]?.find(Boolean)?.i ?? 0), [days, cols]);
  const { active, longest, perDay } = useMemo(() => stats(days), [days]);
  // The graph is drawn at the grid's height so switching views never jumps.
  const gridH = width
    ? Math.round((7 * (width - (shown - 1) * GAP)) / shown + 6 * GAP + LABEL_ROW)
    : undefined;

  return (
    <>
      <TileHeading
        id="home-github"
        count={total}
        className="items-center"
        aside={
          <div role="group" aria-label="Contribution view" className="flex border border-neutral-200 p-0.5">
            {VIEWS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-pressed={view === id}
                title={label}
                onClick={() => setView(id)}
                // No transitions: the selected state must swap in one frame, or the
                // outgoing button's background fades while the new one is already
                // dark and both read as selected. The mobile tap flash is off too.
                className={cn(
                  "touch-manipulation p-1.5 [-webkit-tap-highlight-color:transparent]",
                  view === id ? "bg-neutral-900 text-white" : "text-neutral-500 hover:text-blue-600",
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              </button>
            ))}
          </div>
        }
      >
        Contributions
      </TileHeading>

      <div ref={box} style={{ height: gridH }}>
        {view === "grid" ? (
          <Heatmap cols={cols} />
        ) : (
          <Wave days={visibleDays} height={gridH} width={width ?? undefined} />
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-neutral-500">
        <p className="tabular-nums">
          {active} active days · {longest}-day longest streak · avg {perDay.toFixed(1)} commits/day
        </p>
        {/* One legend per view, in the same slot, so the tile's height never changes. */}
        {view === "grid" ? (
          <div className="flex items-center gap-1 text-[10px]" aria-hidden>
            Less
            {LEVEL.map((c) => (
              <span key={c} className={cn("h-2.5 w-2.5", c)} />
            ))}
            More
          </div>
        ) : (
          <div className="flex items-center gap-3 text-[10px]" aria-hidden>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full bg-blue-600" />
              Weekly
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-t border-dotted border-neutral-900/50" />
              4-week avg
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full border-[1.5px] border-blue-600 bg-white" />
              Peak
            </span>
          </div>
        )}
      </div>
    </>
  );
}
