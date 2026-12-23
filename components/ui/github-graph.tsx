import { Data } from "@/lib/siteConfig";
import Section from "@/components/ui/section";
import Divider from "@/components/ui/divider";
import SectionHeading from "@/components/ui/section-heading";
import Count from "@/components/ui/count";
import { GitHub } from "@/components/icons/IconLibrary";
import Wave from "@/components/ui/contrib/wave";
import { getContributions, stats, toWeeks } from "@/lib/github-contributions";

export default async function GithubGraph() {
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
    <>
      <Divider />
      <Section className="py-12" aria-labelledby="home-github">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <SectionHeading id="home-github">
            Contributions
            <Count n={data.total} />
          </SectionHeading>
          <a
            href={Data.links.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="text-neutral-500 transition-colors hover:text-blue-600"
          >
            <GitHub className="h-5 w-5" />
          </a>
        </div>
        <Wave days={data.days} />
        <dl className="mt-6 grid grid-cols-3 border-t border-neutral-200">
          {items.map((s) => (
            <div key={s.label} className="pt-3">
              <dt className="text-xs text-neutral-500">{s.label}</dt>
              <dd className="font-display text-xl text-neutral-900 tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
