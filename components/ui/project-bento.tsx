import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/siteConfig";

type Project = (typeof projects)[number];

// Decide how many columns each card spans in the 2-col bento grid.
// Featured (first) and long-description cards go wide; avoid orphans in a row.
function computeSpans(items: Project[]): number[] {
  const spans: number[] = [];
  let col = 0;
  items.forEach((p, i) => {
    let span = i === 0 || p.description.length > 150 ? 2 : 1;
    if (span === 1 && col === 1 && i === items.length - 1) span = 1;
    if (span === 2 && col === 1) {
      // wide card can't start mid-row: widen previous card instead
      spans[i - 1] = 2;
      col = 0;
    }
    if (span === 1 && i === items.length - 1 && col === 0) span = 2;
    spans.push(span);
    col = (col + span) % 2;
  });
  return spans;
}

export default function ProjectBento({ limit }: { limit?: number }) {
  const items = limit ? projects.slice(0, limit) : projects;
  const spans = computeSpans(items);

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 grid-flow-dense">
      {items.map((project, i) => {
        const wide = spans[i] === 2;
        const featured = i === 0;
        return (
          <li key={`${project.name}-${i}`} className={wide ? "sm:col-span-2" : ""}>
            <Link
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`group relative flex h-full flex-col justify-between gap-6 overflow-hidden border border-neutral-300 bg-white/60 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-600/40 hover:bg-white hover:shadow-[0_8px_30px_-12px_rgba(37,99,235,0.25)] ${
                featured ? "sm:p-6" : ""
              }`}
            >
              {featured && (
                <div
                  aria-hidden
                  className="hatch pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-60 [mask-image:linear-gradient(to_left,black,transparent)]"
                />
              )}
              <div className="relative flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <h3
                    className={`font-display font-normal leading-tight text-neutral-900 transition-colors group-hover:text-blue-600 ${
                      featured ? "text-4xl" : "text-2xl"
                    }`}
                  >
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
                      className=" border border-neutral-300 bg-neutral-100 px-2.5 py-0.5 text-xs text-neutral-700"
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
          </li>
        );
      })}
    </ul>
  );
}
