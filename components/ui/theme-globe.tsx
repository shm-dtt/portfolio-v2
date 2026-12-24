"use client";

import Globe, { spinGlobe } from "@/components/ui/globe";
import { Data } from "@/lib/siteConfig";
import { toggleTheme, useTheme } from "@/lib/use-theme";
import { cn } from "@/lib/utils";

const city = Data.location.split(",")[0];

/**
 * The Based in globe doubles as the theme switch. The site follows the sky
 * over the location on its own (dark after sunset); clicking the globe spins
 * it once around while the other theme sweeps out from it across the page.
 * The choice lasts until the page is reloaded (see lib/theme.ts).
 *
 * The whole globe square is the hit area (no rounding): the globe fades out
 * toward its edge, so a round target would leave dead spots that still look
 * like globe.
 */
export default function ThemeGlobe({
  location,
  className,
}: {
  location: [number, number];
  className?: string;
}) {
  const state = useTheme();
  const next = state?.theme === "dark" ? "light" : "dark";
  const hint = !state
    ? "Switch theme"
    : state.manual
      ? `Click the globe for ${next} mode.`
      : `${state.night ? "Night" : "Day"} in ${city}, so the site is ${state.theme}. Click the globe for ${next} mode.`;

  return (
    <button
      type="button"
      aria-label={state ? `Switch to ${next} mode` : "Switch theme"}
      title={hint}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        spinGlobe();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className={cn(
        "group/globe absolute cursor-pointer [-webkit-tap-highlight-color:transparent]",
        className,
      )}
    >
      <Globe
        location={location}
        className="w-full transition-transform duration-500 ease-out group-hover/globe:scale-105 group-active/globe:scale-95"
      />
    </button>
  );
}
