import { Data } from "@/lib/siteConfig";
import Section from "@/components/ui/section";
import Divider from "@/components/ui/divider";

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const LEVEL_FILL = [
  "fill-neutral-200",
  "fill-blue-200",
  "fill-blue-300",
  "fill-blue-500",
  "fill-blue-600",
];

const LEVEL_CLASS = [
  "bg-neutral-200",
  "bg-blue-200",
  "bg-blue-300",
  "bg-blue-500",
  "bg-blue-600",
];

async function getContributions(username: string) {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
      { next: { revalidate: 60 * 60 * 12 } },
    );
    if (!res.ok) return null;
    const json = await res.json();
    return {
      total: json.total?.lastYear as number,
      days: json.contributions as Day[],
    };
  } catch {
    return null;
  }
}

export default async function GithubGraph() {
  const username = Data.links.github.split("/").filter(Boolean).pop() ?? "";
  const data = await getContributions(username);
  if (!data || !data.days?.length) return null;

  // Pad so the first column starts on Sunday (rows = weekdays).
  const lead = new Date(`${data.days[0].date}T00:00:00Z`).getUTCDay();
  const cells: (Day | null)[] = [...Array(lead).fill(null), ...data.days];
  const weeks = Math.ceil(cells.length / 7);

  // Month labels at the first week in which a new month starts.
  const labels: { week: number; text: string }[] = [];
  let lastMonth = -1;
  for (let w = 0; w < weeks; w++) {
    const first = cells.slice(w * 7, w * 7 + 7).find(Boolean) as
      Day | undefined;
    if (!first) continue;
    const d = new Date(`${first.date}T00:00:00Z`);
    if (d.getUTCMonth() !== lastMonth) {
      lastMonth = d.getUTCMonth();
      labels.push({
        week: w,
        text: d.toLocaleDateString("en-US", {
          month: "short",
          timeZone: "UTC",
        }),
      });
    }
  }

  const cell = 10;
  const gap = 3;
  const top = 16; // room for month labels
  const width = weeks * (cell + gap) - gap;
  const height = top + 7 * (cell + gap) - gap;

  return (
    <>
      <Divider />
      <Section className="py-12" aria-labelledby="home-github">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2
            id="home-github"
            className="font-display text-2xl text-neutral-900 font-normal"
          >
            Contributions
          </h2>
          <a
            href={Data.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-neutral-500 transition-colors hover:text-blue-600"
          >
            {data.total} in the last year
          </a>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block w-full h-auto"
          role="img"
          aria-label={`${data.total} GitHub contributions in the last year`}
        >
          {labels.map((l) => (
            <text
              key={`${l.week}-${l.text}`}
              x={l.week * (cell + gap)}
              y={9}
              fontSize={9}
              className="fill-neutral-500"
            >
              {l.text}
            </text>
          ))}
          {cells.map((day, i) => {
            if (!day) return null;
            const week = Math.floor(i / 7);
            const row = i % 7;
            return (
              <rect
                key={day.date}
                x={week * (cell + gap)}
                y={top + row * (cell + gap)}
                width={cell}
                height={cell}
                rx={0}
                className={LEVEL_FILL[day.level]}
              >
                <title>{`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}</title>
              </rect>
            );
          })}
        </svg>

        <div className="mt-4 flex items-center justify-end gap-1.5 text-xs text-neutral-500">
          Less
          {LEVEL_CLASS.map((c) => (
            <span key={c} className={`h-[10px] w-[10px] ${c}`} />
          ))}
          More
        </div>
      </Section>
    </>
  );
}
