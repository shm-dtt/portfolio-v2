/// <reference types="react/canary" />
import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page's content so route changes animate (see the view-transition
 * rules in globals.css). The nav is anchored and never moves; only the page
 * under it does:
 * - "nav-forward" / "nav-back" (set by the nav from its 01/02/03 order, and by
 *   back / post links) slide the old page out and the new one in from the side
 *   you're heading to;
 * - any other navigation (home tiles, etc.) gets a soft fade-and-rise.
 *
 * Has to live in each page.tsx, not the layout: layouts persist across
 * navigations, so enter / exit never fire there.
 */
const byType = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "page-fade",
};

export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={byType} exit={byType} default="none">
      {children}
    </ViewTransition>
  );
}
