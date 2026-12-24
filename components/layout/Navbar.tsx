"use client";
import { Data } from "@/lib/siteConfig";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Experience", href: "/experience" },
  { label: "Projects", href: "/projects" },
  { label: "Thoughts", href: "/thoughts" },
] as const;

/**
 * Navigation as a full-width bento tile at the top of every page, built from
 * the site's own pieces rather than a generic tab bar, and the same at every
 * size: a logo cell (home), then one cell per section, each like a tiny tile:
 * - an index ("01") in the small-caps tile-label style;
 * - a square marker, as on the experience timeline: filled blue for the page
 *   you're on, hollow otherwise;
 * - the section name in the display serif, like the page titles, in blue
 *   for the page you're on;
 * - hovering a section fades in the hatch used for "featured" and "current"
 *   things elsewhere.
 *
 * Page transitions (see PageTransition and globals.css): the nav is anchored
 * while the page under it slides, in the direction of the 01/02/03 order, and
 * the blue marker glides from the old section's cell to the new one.
 */

/** Position in the nav order: home 0, then 1..n; -1 for anything else. */
function navIndex(path: string) {
  if (path === "/") return 0;
  return items.findIndex((item) => path.startsWith(item.href)) + 1 || -1;
}

/** Slide toward the side of the nav the link sits on. */
function transitionTypesFor(from: string, to: string) {
  const a = navIndex(from);
  const b = navIndex(to);
  if (from === to || a === -1) return undefined;
  // Same section means going from a post back up to its list.
  return b > a ? ["nav-forward"] : ["nav-back"];
}
export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <nav
      aria-label="Main"
      className="border border-neutral-300 bg-white [view-transition-name:site-nav]"
    >
      <ul className="flex divide-x divide-neutral-300">
        <li className="w-14 shrink-0 sm:w-20">
          <Link
            href="/"
            aria-label={`${Data.fullName}, home`}
            aria-current={isHome ? "page" : undefined}
            transitionTypes={transitionTypesFor(pathname, "/")}
            className="group flex h-full items-center justify-center py-4"
          >
            <Image
              src="/favicon.ico"
              alt=""
              width={28}
              height={28}
              unoptimized
              preload
              className="h-6 w-6 transition-transform duration-700 ease-out group-hover:rotate-90 sm:h-7 sm:w-7"
            />
          </Link>
        </li>
        {items.map((item, i) => {
          const active = pathname.startsWith(item.href);
          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                transitionTypes={transitionTypesFor(pathname, item.href)}
                className="group relative flex h-full flex-col justify-between gap-3 overflow-hidden px-3 py-3 sm:gap-4 sm:px-6 sm:py-4"
              >
                <span
                  aria-hidden
                  className="hatch pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [mask-image:linear-gradient(to_left,black,transparent)] group-hover:opacity-50"
                />
                <span
                  aria-hidden
                  className="relative flex items-center justify-between"
                >
                  <span className="text-[10px] tracking-[0.14em] text-neutral-400 tabular-nums sm:text-[11px]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "h-2 w-2 border transition-colors",
                      // Only one cell is active, so the name is unique: the
                      // marker morphs from the old cell to the new one.
                      active
                        ? "border-blue-600 bg-blue-600 [view-transition-name:nav-marker]"
                        : "border-neutral-400 bg-white group-hover:border-blue-600",
                    )}
                  />
                </span>
                <span
                  className={cn(
                    "relative -my-1 truncate py-1 font-display text-lg leading-tight transition-colors sm:text-2xl",
                    active
                      ? "text-blue-600"
                      : "text-neutral-500 group-hover:text-neutral-900",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
