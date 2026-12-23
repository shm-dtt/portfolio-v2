export interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface Week {
  start: string;
  days: Day[];
  sum: number;
}

export async function getContributions(username: string) {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
      { next: { revalidate: 60 * 60 * 12 } },
    );
    if (!res.ok) return null;
    const json = await res.json();
    const days = json.contributions as Day[];
    if (!days?.length) return null;
    return { total: json.total?.lastYear as number, days };
  } catch {
    return null;
  }
}

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** Group days into Sunday-start weeks. */
export function toWeeks(days: Day[]): Week[] {
  const weeks: Week[] = [];
  for (const day of days) {
    if (utc(day.date).getUTCDay() === 0 || weeks.length === 0) {
      weeks.push({ start: day.date, days: [], sum: 0 });
    }
    const w = weeks[weeks.length - 1];
    w.days.push(day);
    w.sum += day.count;
  }
  return weeks;
}

export function monthTicks(weeks: Week[]) {
  const ticks: { i: number; text: string }[] = [];
  let last = -1;
  weeks.forEach((w, i) => {
    const d = utc(w.start);
    if (d.getUTCMonth() !== last) {
      last = d.getUTCMonth();
      ticks.push({
        i,
        text: d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      });
    }
  });
  return ticks;
}

export function monthTotals(days: Day[]) {
  const map = new Map<string, { label: string; short: string; sum: number }>();
  for (const d of days) {
    const key = d.date.slice(0, 7);
    const dt = utc(d.date);
    const m = map.get(key) ?? {
      label: dt.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }),
      short: dt.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      sum: 0,
    };
    m.sum += d.count;
    map.set(key, m);
  }
  return [...map.entries()].map(([key, v]) => ({ key, ...v }));
}

export function weekdayTotals(days: Day[]) {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const sums = Array(7).fill(0) as number[];
  for (const d of days) sums[utc(d.date).getUTCDay()] += d.count;
  // Monday-first
  return [1, 2, 3, 4, 5, 6, 0].map((i) => ({ name: names[i], sum: sums[i] }));
}

export function stats(days: Day[]) {
  let streak = 0;
  let longest = 0;
  let active = 0;
  for (const d of days) {
    if (d.count > 0) active++;
    streak = d.count > 0 ? streak + 1 : 0;
    longest = Math.max(longest, streak);
  }
  return { active, longest };
}

export const fmtDate = (iso: string) =>
  utc(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
