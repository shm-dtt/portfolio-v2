const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Months since year 0 for the current month, in IST (where the site's owner is). */
function currentMonthIndex() {
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date())
    .split("-")
    .map(Number);
  return year * 12 + (month - 1);
}

/** "Jan 2026", "July 2024", "Sept 2023" or "Present" -> months since year 0. */
function parseMonth(text: string): number | null {
  const t = text.trim().toLowerCase();
  if (t === "present") return currentMonthIndex();
  const match = t.match(/^([a-z]+)\.?\s+(\d{4})$/);
  if (!match) return null;
  const month = MONTHS.indexOf(match[1].slice(0, 3));
  return month === -1 ? null : Number(match[2]) * 12 + month;
}

/**
 * Total time across roles from their "Start - End" durations, counted the way
 * LinkedIn does: both the start and end months count (Aug 2023 - May 2024 is 10
 * months). Overlapping roles are merged so no month is counted twice; gaps
 * between roles are not counted. Unparseable durations are skipped.
 */
export function totalExperienceMonths(durations: string[]): number {
  const ranges = durations
    .map((d) => d.split(/\s+[-–—]\s+/))
    .map(([start, end]) => [parseMonth(start ?? ""), parseMonth(end ?? "")] as const)
    .filter((r): r is readonly [number, number] => r[0] !== null && r[1] !== null && r[1] >= r[0])
    .sort((a, b) => a[0] - b[0]);

  let total = 0;
  let current: [number, number] | null = null;
  for (const [start, end] of ranges) {
    if (current && start <= current[1]) {
      current[1] = Math.max(current[1], end);
    } else {
      if (current) total += current[1] - current[0] + 1;
      current = [start, end];
    }
  }
  if (current) total += current[1] - current[0] + 1;
  return total;
}

/** 18 -> "1y6m", 24 -> "2y", 7 -> "7m". */
export function formatYearsMonths(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return [years && `${years}y`, months && `${months}m`].filter(Boolean).join("") || "0m";
}

/** Heading count for a list of roles, e.g. "3y4m" (used on home and /experience). */
export function experienceTotalLabel(roles: { duration: string }[]): string {
  return formatYearsMonths(totalExperienceMonths(roles.map((r) => r.duration)));
}
