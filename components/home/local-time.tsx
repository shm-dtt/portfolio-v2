"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/use-theme";

const fmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Live clock in IST. Renders a placeholder on the server to avoid hydration mismatch. */
export default function LocalTime() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <time className="font-display text-3xl leading-none tabular-nums text-neutral-900">
      {now ?? "--:--"}
    </time>
  );
}

/** Sun or moon for the sky over the location right now (which sets the theme). */
export function SkyIcon() {
  const state = useTheme();
  if (!state) return null;
  const Icon = state.night ? Moon : Sun;
  return (
    <span className="self-center text-neutral-500">
      <Icon className="h-3.5 w-3.5" aria-hidden />
      <span className="sr-only">{state.night ? "night" : "day"}</span>
    </span>
  );
}
