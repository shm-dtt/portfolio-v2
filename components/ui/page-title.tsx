import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Tile } from "@/components/ui/bento";
import { cn } from "@/lib/utils";

/**
 * Page header as the first bento tile under the nav, so every page reads as the
 * same grid as home: title (children), an optional one-line description, and an
 * optional footer row (e.g. a post's date / share). Blog posts pass `back` for a
 * simple "Back" link above the title; it keeps a 44px-tall hit area, and the
 * negative margin lines its chevron up with the tile's content edge.
 */
export default function PageTitle({
  back,
  description,
  footer,
  className,
  children,
}: {
  back?: { href: string; label?: string };
  description?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tile className={cn("not-prose gap-3", className)}>
      {back && (
        <Link
          href={back.href}
          transitionTypes={["nav-back"]}
          aria-label={back.label}
          className="-my-2 -ml-1.5 inline-flex h-11 w-fit items-center gap-1 pr-2 pl-1 text-sm text-neutral-500 transition-colors hover:text-blue-600"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Back
        </Link>
      )}
      <h1 className="font-display text-4xl font-normal leading-tight tracking-tight text-neutral-900 md:text-5xl">
        {children}
      </h1>
      {description && (
        <p className="text-pretty text-neutral-600">{description}</p>
      )}
      {footer && <div className="mt-3">{footer}</div>}
    </Tile>
  );
}
