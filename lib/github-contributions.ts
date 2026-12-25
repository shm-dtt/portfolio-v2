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

/**
 * One tick per month, placed where the 1st actually falls (in week units, so it
 * can be fractional). Spacing then follows month length instead of snapping to
 * whole weeks, which made 4- and 5-week months look unevenly spaced. A leading
 * partial month (data starts mid-month) gets no tick.
 */
export function monthTicks(weeks: Week[]) {
  const ticks: { i: number; text: string }[] = [];
  if (!weeks.length) return ticks;
  const first = utc(weeks[0].start);
  const origin = first.getTime() - first.getUTCDay() * 864e5; // Sunday of week 0
  const lastDay = weeks[weeks.length - 1].days.at(-1)!.date;
  const end = utc(lastDay);
  const d = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1));
  while (d <= end) {
    if (d >= first) {
      ticks.push({
        i: (d.getTime() - origin) / (7 * 864e5),
        text: d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      });
    }
    d.setUTCMonth(d.getUTCMonth() + 1);
  }
  return ticks;
}

export function stats(days: Day[]) {
  let streak = 0;
  let longest = 0;
  let active = 0;
  let sum = 0;
  for (const d of days) {
    if (d.count > 0) active++;
    sum += d.count;
    streak = d.count > 0 ? streak + 1 : 0;
    longest = Math.max(longest, streak);
  }
  /** Contributions per day, over every day in the range (quiet days included). */
  const perDay = days.length ? sum / days.length : 0;
  return { active, longest, perDay };
}

export const fmtDate = (iso: string) =>
  utc(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

/**
 * Lay days out GitHub-style: one column per Sunday-start week, one row per
 * weekday. Cells outside the data (before the first day / after today) are null.
 * Each cell keeps its index into `days` so ranges can be sliced back out.
 */
export interface Cell {
  day: Day;
  i: number;
}

export function toMatrix(days: Day[]): (Cell | null)[][] {
  const cols: (Cell | null)[][] = [];
  days.forEach((day, i) => {
    const r = utc(day.date).getUTCDay();
    if (r === 0 || cols.length === 0) cols.push(Array(7).fill(null));
    cols[cols.length - 1][r] = { day, i };
  });
  return cols;
}

export const fmtDay = (iso: string) =>
  utc(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

export const monthLabel = (iso: string) =>
  utc(iso).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
