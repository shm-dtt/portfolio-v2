import { Data } from "@/lib/siteConfig";
import { Tile, TileHeading } from "@/components/ui/bento";
import { GitHub } from "@/components/icons/IconLibrary";
import Wave from "@/components/ui/contrib/wave";
import { getContributions, stats, toWeeks } from "@/lib/github-contributions";

export default async function GithubGraph({ className }: { className?: string }) {
  if (!Data.links.github) return null;
  const username = Data.links.github.split("/").filter(Boolean).pop() ?? "";
  const data = await getContributions(username);
  if (!data) return null;

  const max = Math.max(...toWeeks(data.days).map((w) => w.sum), 1);
  const { active, longest } = stats(data.days);
  const items = [
    { label: "Active days", value: active },
    { label: "Longest streak", value: `${longest}d` },
    { label: "Busiest week", value: max },
  ];

  return (
    <Tile className={className} aria-labelledby="home-github">
      <TileHeading
        id="home-github"
        count={data.total}
        aside={
          <a
            href={Data.links.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="text-neutral-500 transition-colors hover:text-blue-600"
          >
            <GitHub className="h-5 w-5" />
          </a>
        }
      >
        Contributions
      </TileHeading>
      <div className="mb-6">
        <Wave days={data.days} />
      </div>
      <dl className="mt-auto grid grid-cols-3 border-t border-neutral-200">
        {items.map((s) => (
          <div key={s.label} className="pt-3">
            <dt className="text-xs text-neutral-500">{s.label}</dt>
            <dd className="font-display text-xl text-neutral-900 tabular-nums">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </Tile>
  );
}
