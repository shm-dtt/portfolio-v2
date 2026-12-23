"use client";

import { useEffect, useMemo, useState } from "react";
import { List, X } from "lucide-react";
import { cn } from "@/lib/utils";
// Type-only import: the post data itself is passed in as a prop so that
// the whole velite collection is not bundled into this client component.
import type { Post } from "#site/content";

type TocEntry = Post["toc"][number];

interface TocItem {
  id: string;
  text: string;
  level: number;
}

// Recursively flatten toc data into TocItem[]
function flattenToc(toc: TocEntry[], level = 1): TocItem[] {
  let items: TocItem[] = [];
  toc.forEach((entry) => {
    const id = entry.url.replace(/^#/, "");
    items.push({
      id,
      text: entry.title,
      level,
    });
    if (entry.items && entry.items.length > 0) {
      items = items.concat(flattenToc(entry.items, level + 1));
    }
  });
  return items;
}

/** Flattened TOC plus the id of the heading currently in view. */
function useToc(rawToc: TocEntry[]) {
  const toc = useMemo(() => flattenToc(rawToc ?? []), [rawToc]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (toc.length === 0) return;

    // Intersection observer for active heading
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0% -35% 0%", threshold: 0 }
    );

    toc.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [toc]);

  return { toc, activeId };
}

function scrollToHeading(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Indent nested headings
const getIndentationStyle = (level: number) => ({
  marginLeft: `${(level - 1) * 16}px`,
});

/**
 * lg and up: the post's contents as a sticky bento tile beside the article,
 * with the heading in view highlighted.
 */
export function TocSidebar({ toc: rawToc }: { toc: TocEntry[] }) {
  const { toc, activeId } = useToc(rawToc);
  if (toc.length === 0) return null;

  return (
    <nav
      aria-label="On this page"
      className="sticky top-3 hidden max-h-[calc(100vh-1.5rem)] self-start overflow-y-auto pt-8 pb-5 lg:block"
    >
      <p className="mb-3 text-[11px] uppercase tracking-[0.14em] text-neutral-500">
        On this page
      </p>
      <ul className="flex flex-col border-l border-neutral-300">
        {toc.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => scrollToHeading(item.id)}
              style={{ paddingLeft: `${12 + (item.level - 1) * 12}px` }}
              className={cn(
                "-ml-px block w-full border-l py-1.5 pr-2 text-left text-sm transition-colors",
                activeId === item.id
                  ? "border-blue-600 text-neutral-900"
                  : "border-transparent text-neutral-500 hover:text-neutral-900",
              )}
            >
              {item.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Below lg: floating button that opens the contents as a panel. */
export default function FloatingTocButton({
  toc: rawToc,
}: {
  toc: TocEntry[];
}) {
  const { toc, activeId } = useToc(rawToc);
  const [isOpen, setIsOpen] = useState(false);

  const handleClick = (id: string) => {
    scrollToHeading(id);
    setIsOpen(false);
  };

  if (toc.length === 0) return null;

  return (
    <div className="lg:hidden">
      {isOpen && (
        <div
          className="fixed inset-0 bg-neutral-900/10 backdrop-blur-sm z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* TOC Panel */}
      <div
        className={cn(
          "fixed right-6 bottom-6 z-50 bg-neutral-50 border border-neutral-300 shadow-xl transition-all duration-300 ease-in-out max-h-96 overflow-y-auto",
          isOpen
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-4 scale-95 pointer-events-none",
          "w-80 max-w-[calc(100vw-4rem)]"
        )}
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm text-neutral-600">
              Table of Contents
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-neutral-500 hover:text-neutral-900 transition-colors"
              aria-label="Close table of contents"
            >
              <X size={16} />
            </button>
          </div>
          <nav>
            <ul className="space-y-2">
              {toc.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => handleClick(item.id)}
                    style={getIndentationStyle(item.level)}
                    className={cn(
                      "block text-sm text-left w-full hover:text-neutral-900 transition-colors duration-200 py-1 px-2 hover:bg-neutral-200",
                      item.level === 1 && "font-medium",
                      activeId === item.id
                        ? "text-neutral-900 font-medium bg-neutral-200"
                        : "text-neutral-500"
                    )}
                  >
                    {item.text}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed right-6 bottom-6 z-50 p-3 bg-neutral-900 hover:bg-neutral-700 text-neutral-50 shadow-lg transition-all duration-300 ease-in-out transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-neutral-400 focus:ring-offset-2 focus:ring-offset-neutral-100",
          isOpen && "bg-neutral-700"
        )}
        aria-label="Toggle table of contents"
      >
        {isOpen ? <X size={20} /> : <List size={20} />}
      </button>
    </div>
  );
}
