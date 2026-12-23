import type { HTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import Count from "@/components/ui/count";

/** Base surface for a bento cell. Spans are set by the caller via className. */
export function Tile({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn(
        "relative flex min-w-0 flex-col border border-neutral-300 bg-white p-4 sm:p-6",
        className,
      )}
      {...rest}
    >
      {children}
    </section>
  );
}

/**
 * Tile title: serif h2 with an optional count and a trailing slot (icon/link).
 * 30px at every size, the same as the other tile display text (the time, the
 * Resume link), so all tiles share one level under the page/intro titles.
 */
export function TileHeading({
  id,
  count,
  aside,
  className,
  children,
}: {
  id: string;
  count?: number | string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("mb-5 flex items-baseline justify-between gap-4", className)}>
      <h2
        id={id}
        className="font-display text-3xl font-normal leading-tight tracking-tight text-neutral-900"
      >
        {children}
        {count !== undefined && <Count n={count} />}
      </h2>
      {aside}
    </div>
  );
}

/** Small uppercase label for compact tiles. */
export function TileLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] uppercase tracking-[0.14em] text-neutral-500">
      {children}
    </p>
  );
}

export function ViewAll({ href, children = "View All" }: { href: string; children?: ReactNode }) {
  return (
    <Link
      href={href}
      className="group mt-auto inline-flex w-fit items-center gap-1 pt-5 text-sm text-neutral-600 transition-colors hover:text-blue-600"
    >
      {children}
      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  );
}

/**
 * Whole-tile link with a label on top and a big serif call to action at the bottom.
 * Used for small "go somewhere" cells (e.g. resume).
 */
export function LinkTile({
  href,
  label,
  external = false,
  className,
  children,
  note,
  watermark,
}: {
  href: string;
  label: ReactNode;
  external?: boolean;
  className?: string;
  children: ReactNode;
  note?: ReactNode;
  /** Large faint graphic behind the content, e.g. a file icon. */
  watermark?: ReactNode;
}) {
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={cn(
        "group relative flex flex-col justify-between gap-6 overflow-hidden border border-neutral-300 bg-white p-4 sm:p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-600/40 hover:shadow-[0_8px_30px_-12px_rgba(37,99,235,0.25)]",
        className,
      )}
    >
      {watermark && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-4 -right-7 rotate-12 text-neutral-100/70 transition-colors duration-300 group-hover:text-blue-50/80 [&>svg]:h-32 [&>svg]:w-32"
        >
          {watermark}
        </span>
      )}
      <div className="relative">
        <TileLabel>{label}</TileLabel>
      </div>
      <div className="relative flex flex-col gap-2">
        <div className="flex items-end justify-between gap-3">
          <span className="font-display text-3xl leading-none text-neutral-900 transition-colors group-hover:text-blue-600">
            {children}
          </span>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-neutral-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600" />
        </div>
        {note && <p className="text-sm text-neutral-500">{note}</p>}
      </div>
    </Link>
  );
}
