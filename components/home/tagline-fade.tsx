"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/** How long a tagline stays fully visible. */
const HOLD_MS = 3200;
/** Fade lengths; keep in sync with .tagline-in / .tagline-out in globals.css. */
const IN_MS = 600;
const OUT_MS = 500;
/** Delay between neighbouring letters, so the fade sweeps left to right. */
const STAGGER_MS = 20;
/**
 * Each new letter starts fading in once the old letter in its place is this
 * far through fading out. Both waves move at the same speed, so the gap is the
 * same everywhere on the line and no spot sits empty.
 */
const OVERLAP = 0.5;
const IN_OFFSET_MS = OUT_MS * OVERLAP;

type State = { index: number; prev: number | null };

/** The pre-paint script in the root layout picks the first line (null on the server). */
const noopSubscribe = () => () => {};
const readStart = () => Number(document.documentElement.dataset.tagline) || 0;
const serverStart = () => null;

/**
 * Renders "<prefix> <tagline>" and cycles the tagline through `lines` in a
 * shuffled order. The old line's letters fade out left to right, and each new
 * letter starts fading in once the old one in its place is half gone.
 *
 * Everything is stacked in one grid cell: invisible copies of the first
 * heading (so the box is always as tall as the tallest one and nothing below
 * moves), the outgoing line, and the live line. The tagline flows inline after
 * the prefix and wraps like normal text. Until hydration a small stylesheet
 * shows the line the layout script picked, so there's no flash. Instant swap
 * under prefers-reduced-motion.
 */
export default function TaglineFade({
  prefix,
  lines: fixedLines,
  extraOptions = [],
}: {
  prefix: string;
  /** The hardcoded lines. They alone set the box height. */
  lines: string[];
  /**
   * Optional extra line (e.g. "listening to ...") as candidates, longest first.
   * The first one that fits in the height the fixed lines already take, at the
   * current screen width, joins the rotation; if none fits, none is shown.
   */
  extraOptions?: string[];
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const [extra, setExtra] = useState<string | null>(null);
  const optionsKey = extraOptions.join("\n");
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const reserved = Math.max(0, ...Array.from(wrap.querySelectorAll<HTMLElement>("[data-reserve]"), (el) => el.offsetHeight));
      const probes = Array.from(wrap.querySelectorAll<HTMLElement>("[data-probe]"));
      const fit = probes.find((el) => el.offsetHeight <= reserved + 1);
      setExtra(fit ? (fit.dataset.probe ?? null) : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [optionsKey]);
  const lines = extra ? [...fixedLines, extra] : fixedLines;
  const start = useSyncExternalStore(noopSubscribe, readStart, serverStart);
  const [state, setState] = useState<State | null>(null);
  // Lines can be added or removed while mounted (e.g. a live "listening to" line).
  // The timers read the latest list from here, so changing it doesn't restart the cycle's text.
  const linesRef = useRef(lines);
  useEffect(() => {
    linesRef.current = lines;
  });
  const count = lines.length;
  const prevCount = useRef(count);

  useEffect(() => {
    if (start === null || count < 2) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Resume from the line on screen if it still exists.
    let index = state && state.index < count ? state.index : start % count;
    // A line that was just added (the live Spotify one, always last) goes next instead of waiting for its random turn.
    let queue: number[] = count > prevCount.current && index !== count - 1 ? [count - 1] : [];
    prevCount.current = count;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (queue.length === 0) queue = shuffled(linesRef.current.length, index);
        const prev = index;
        index = queue.shift()!;
        if (reduceMotion.matches) {
          setState({ index, prev: null });
          schedule();
          return;
        }
        setState({ index, prev });
        const outEnd = waveMs(linesRef.current[prev] ?? "", OUT_MS);
        const inEnd = IN_OFFSET_MS + waveMs(linesRef.current[index] ?? "", IN_MS);
        timer = setTimeout(() => {
          setState({ index, prev: null });
          schedule();
        }, Math.max(outEnd, inEnd));
      }, HOLD_MS);
    };

    // Don't rotate (or skip lines) in a background tab; settle on the current one.
    const onVisibility = () => {
      clearTimeout(timer);
      if (document.hidden) setState({ index, prev: null });
      else schedule();
    };

    schedule();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `state` is only read to resume; `count` restarts the cycle
  }, [start, count]);

  let live: ReactNode;
  let outgoing: ReactNode = null;
  if (start === null) {
    const opt = (i: number) => `[data-tagline-option="${i}"]`;
    const css = [
      `html:not([data-tagline]) [data-tagline-option]:not(${opt(0)})`,
      ...lines.map((_, i) => `html[data-tagline="${i}"] [data-tagline-option]:not(${opt(i)})`),
    ].join(",");
    live = (
      <>
        {lines.map((line, i) => (
          <span key={i} data-tagline-option={i}>
            {line}
          </span>
        ))}
        {lines.length > 1 && <style>{`${css}{display:none}`}</style>}
      </>
    );
  } else {
    // Lines can shrink (the live "listening to" line goes away); fall back if an index is gone.
    const raw = state ?? { index: start % lines.length, prev: null };
    const index = raw.index < lines.length ? raw.index : start % lines.length;
    const prev = raw.prev !== null && raw.prev < lines.length ? raw.prev : null;
    const line = lines[index];
    live = (
      <>
        {/* Keyed so a new line remounts its letters and replays the fade. */}
        <span key={`${index}-${prev}`} aria-hidden>
          {prev === null ? line : letters(line, "tagline-in", IN_OFFSET_MS)}
        </span>
        <span className="sr-only">{line}</span>
      </>
    );
    if (prev !== null) {
      outgoing = (
        <span key={`out-${prev}-${index}`} aria-hidden className="[grid-area:1/1]">
          {/* Holds the prefix's space without drawing it twice. */}
          <span className="invisible">{prefix} </span>
          <em className="text-[0.75em] text-neutral-500">{letters(lines[prev], "tagline-out", 0)}</em>
        </span>
      );
    }
  }

  return (
    <span ref={wrapRef} className="relative grid">
      {/* Off-screen probes: the extra-line candidates at the real width, to see which fit. */}
      {extraOptions.map((line) => (
        <span key={line} aria-hidden data-probe={line} className="invisible pointer-events-none absolute inset-x-0 top-0">
          {prefix} <em className="text-[0.75em]">{line}</em>
        </span>
      ))}
      {fixedLines.map((line, i) => (
        <span key={i} aria-hidden data-reserve className="invisible self-start [grid-area:1/1]">
          {prefix} <em className="text-[0.75em]">{line}</em>
        </span>
      ))}
      {outgoing}
      <span className="[grid-area:1/1]">
        {prefix} <em className="text-[0.75em] text-neutral-500">{live}</em>
      </span>
    </span>
  );
}

/** One span per letter with a staggered animation; spaces stay plain text so wrapping is unchanged. */
function letters(line: string, className: string, offsetMs: number) {
  return Array.from(line, (ch, i) =>
    ch === " " ? (
      " "
    ) : (
      <span key={i} className={className} style={{ animationDelay: `${offsetMs + i * STAGGER_MS}ms` }}>
        {ch}
      </span>
    ),
  );
}

/** Time for a whole wave to finish: the last letter's delay plus one fade. */
function waveMs(line: string, fadeMs: number) {
  return (line.length - 1) * STAGGER_MS + fadeMs;
}

/** Indices 0..n-1 in random order, never starting with `avoid` (no repeat across cycles). */
function shuffled(n: number, avoid: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a[0] === avoid) [a[0], a[n - 1]] = [a[n - 1], a[0]];
  return a;
}
