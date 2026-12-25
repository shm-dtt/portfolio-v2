"use client";

import { useEffect, useState } from "react";
import TaglineFade from "@/components/home/tagline-fade";

/** Base URL of the deployed spotify-status app. */
const SPOTIFY_STATUS_URL = "https://shmdtt-spotify.vercel.app";
const POLL_MS = 10_000;
/**
 * Longest "listening to ..." line allowed, so it never wraps onto more lines than
 * the hardcoded taglines already take (no height change, no gap below).
 */
const MAX_CHARS = 63;

type NowPlaying = { artist: string; isPlaying: boolean; title: string };

/**
 * Wraps TaglineFade and, while I'm actually playing something on Spotify,
 * adds "listening to <title> by <artist>" to the rotation. Paused, idle or
 * unreachable means the normal taglines only.
 */
export default function SpotifyTagline({ prefix, lines }: { prefix: string; lines: string[] }) {
  const [song, setSong] = useState<NowPlaying | null>(null);

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`${SPOTIFY_STATUS_URL}/api/spotify/now-playing`, { cache: "no-store" });
        const data: NowPlaying | false | { error: string } = await res.json();
        if (cancelled) return;
        if (data && "isPlaying" in data && data.isPlaying && data.title && data.artist) {
          setSong(data);
        } else {
          setSong(null);
        }
      } catch {
        if (!cancelled) setSong(null);
      }
    };

    poll();
    const id = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", poll);
    };
  }, []);

  // Full line if it fits, else just the title, else skip the line (no truncating).
  const line = song
    ? [`listening to ${song.title} by ${song.artist}.`, `listening to ${song.title}.`].find((l) => l.length <= MAX_CHARS)
    : undefined;
  return <TaglineFade prefix={prefix} lines={line ? [...lines, line] : lines} />;
}
