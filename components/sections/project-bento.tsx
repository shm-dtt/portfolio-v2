import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { mainProjects, orderedProjects, type Project } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import Favicon from "@/components/ui/favicon";

/**
 * Widen some cells from 1 to 2 columns so a run of cells fills whole rows of
 * `cols` with no holes. `spans` are the starting widths (1 or 2); `weights`
 * rank which 1-wide cells should grow first (here: description length).
 * Tries combinations of cells to widen and keeps the highest-weight one that
 * packs cleanly; there are only a handful of cards, so this is cheap.
 */
function fillRows(spans: number[], cols: number, weights: number[]): number[] {
  const total = spans.reduce((a, b) => a + b, 0);
  const candidates = spans.flatMap((s, i) => (s === 1 ? [i] : []));

  const packs = (sp: number[]) => {
    let col = 0;
    for (const s of sp) {
      if (col + s > cols) return false; // would wrap and leave a hole
      col = (col + s) % cols;
    }
    return col === 0;
  };

  let best: number[] | null = null;
  let bestScore = -1;
  let want = (cols - (total % cols)) % cols;
  const pick = (start: number, chosen: number[]) => {
    if (chosen.length === want) {
      const sp = spans.map((s, i) => (chosen.includes(i) ? s + 1 : s));
      const score = chosen.reduce((a, i) => a + weights[i], 0);
      if (packs(sp) && score > bestScore) {
        best = sp;
        bestScore = score;
      }
      return;
    }
    for (let k = start; k < candidates.length; k++) pick(k + 1, [...chosen, candidates[k]]);
  };
  // Widen as few cells as possible; if that can't pack (e.g. a 2-wide cell
  // would start in the last column), try a full extra row's worth.
  for (; want <= candidates.length && !best; want += cols) pick(0, []);
  return best ?? spans;
}

// Full class names so Tailwind can see them.
const SM_SPAN: Record<number, string> = { 1: "sm:col-span-1", 2: "sm:col-span-2" };
const LG_SPAN: Record<number, string> = { 1: "lg:col-span-1", 2: "lg:col-span-2" };

export function ProjectCard({
  project,
  featured = false,
  className = "",
}: {
  project: Project;
  featured?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={project.link}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group relative flex h-full w-full flex-col justify-between gap-6 overflow-hidden border border-neutral-300 bg-white/60 p-4 sm:p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-600/40 hover:bg-white hover:shadow-[0_8px_30px_-12px_rgba(37,99,235,0.25)]",
        className,
      )}
    >
      {featured && (
        <div
          aria-hidden
          className="hatch pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-60 [mask-image:linear-gradient(to_left,black,transparent)]"
        />
      )}
      <div className="relative flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="flex items-center gap-2.5 font-display text-2xl font-normal leading-tight text-neutral-900 transition-colors group-hover:text-blue-600">
            <Favicon href={project.link} className="h-6 w-6" />
            {project.name}
          </h3>
          <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-neutral-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600" />
        </div>
        <p className="text-sm leading-relaxed text-neutral-600 text-pretty">
          {project.description}
        </p>
      </div>
      <div className="relative flex items-end justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {project.techUsed.map((tech) => (
            <span
              key={tech}
              className="whitespace-nowrap border border-neutral-300 bg-neutral-100 px-2.5 py-0.5 text-xs text-neutral-700"
            >
              {tech}
            </span>
          ))}
        </div>
        <span className="text-xs tabular-nums text-neutral-500">
          {project.year}
        </span>
      </div>
    </Link>
  );
}

/** Card grid: 1 column → 2 (sm) → 3 (lg). The first card is featured (wide). */
export default function ProjectBento({
  limit,
  items: itemsProp,
  featureFirst = true,
}: {
  limit?: number;
  items?: Project[];
  featureFirst?: boolean;
}) {
  const items = itemsProp ?? (limit ? orderedProjects.slice(0, limit) : mainProjects);
  const start = items.map((_, i) => (featureFirst && i === 0 ? 2 : 1));
  const weights = items.map((p) => p.description.length);
  const smSpans = fillRows(start, 2, weights);
  const lgSpans = fillRows(start, 3, weights);

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((project, i) => (
        <li
          key={`${project.name}-${i}`}
          className={cn(SM_SPAN[smSpans[i]], LG_SPAN[lgSpans[i]])}
        >
          <ProjectCard project={project} featured={featureFirst && i === 0} />
        </li>
      ))}
    </ul>
  );
}

/** Compact list rows (name, year, description), as used in the home page's Projects tile. */
export function ProjectList({ items, short }: { items: Project[]; short?: boolean }) {
  return (
    <ul className="flex flex-col group/list">
      {items.map((project) => (
        <li key={project.name} className="border-b border-neutral-200 last:border-b-0">
          <Link
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col gap-0.5 py-3"
          >
            <span className="flex items-baseline justify-between gap-4">
              <span className="flex min-w-0 items-center gap-1 text-neutral-900 transition-colors group-has-[a:hover]/list:text-neutral-400 group-hover:!text-blue-600">
                <Favicon href={project.link} className="mr-1.5 h-4 w-4" />
                {project.name}
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-50 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              <span className="text-sm text-neutral-500 whitespace-nowrap tabular-nums">
                {project.year}
              </span>
            </span>
            <span className="text-sm text-neutral-500 text-pretty">{short ? project.shortDescription : project.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
