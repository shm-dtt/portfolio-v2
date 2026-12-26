"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import RichText from "@/components/ui/rich-text";
import { ViewAll } from "@/components/ui/bento";

type Role = {
  company: string;
  logo: string;
  position: string;
  duration: string;
  /** 2-3 short pointers shown when the role is expanded. */
  highlights?: string[];
  /** Full bullets (shown on /experience); only their count is used here. */
  description: string[];
};

const allPointsLabel = (n: number) => `All ${n} ${n === 1 ? "point" : "points"}`;

/**
 * Home page experience timeline. Each role is a toggle: clicking it reveals a few
 * pointers and a "View All" link to that role on /experience.
 * Below lg: vertical timeline, the panel opens under the tapped role.
 * lg+: roles sit side by side and the pointers open in one full-width panel
 * under the whole row (laid out in columns), so there's no empty space around them.
 */
export default function ExperienceTimeline({ roles }: { roles: Role[] }) {
  // Only one role open at a time; clicking the open one closes it.
  const [open, setOpen] = useState<number | null>(null);

  const active = open === null ? null : roles[open];

  return (
    <Fragment>
    <ol className="relative ml-1 flex flex-col gap-6 border-l border-neutral-300 lg:mt-1 lg:ml-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:border-t lg:border-l-0">
      {roles.map((exp, i) => {
        const isOpen = open === i;
        const panelId = `exp-panel-${i}`;
        return (
          <li
            key={`${exp.company}-${exp.position}-${i}`}
            // While a role is open, the others (logo, text, dot) fade and go grey;
            // hovering one brings it back a bit so it still reads as clickable.
            className={`relative pl-6 transition-[opacity,filter] duration-300 lg:pt-6 lg:pl-0 lg:pr-4 ${
              open !== null && !isOpen ? "opacity-40 grayscale hover:opacity-70 hover:grayscale-0" : ""
            }`}
          >
            <span
              aria-hidden
              className={`absolute -left-[5px] top-3 h-[9px] w-[9px] border lg:-top-[5px] lg:left-0 ${
                i === 0 ? "border-blue-600 bg-blue-600" : "border-neutral-400 bg-canvas"
              }`}
            >
              {i === 0 && <span className="absolute -inset-px bg-blue-600 motion-safe:animate-ping" />}
            </span>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="group flex w-full cursor-pointer items-center gap-3 text-left"
            >
              <Image
                src={exp.logo}
                alt=""
                width={32}
                height={32}
                className="shrink-0 border border-neutral-200"
                unoptimized={exp.logo.startsWith("/")}
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={`transition-colors group-hover:text-blue-600 ${isOpen ? "text-blue-600" : "text-neutral-900"}`}>
                  {exp.position}
                  <span className="text-neutral-500"> · {exp.company}</span>
                </span>
                <span className="text-sm text-neutral-500 tabular-nums">{exp.duration}</span>
              </span>
              <ChevronDown
                aria-hidden
                className={`h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-300 group-hover:text-blue-600 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {/* grid-rows 0fr -> 1fr animates height without measuring. */}
            <div
              id={panelId}
              role="region"
              aria-label={`${exp.position} highlights`}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none lg:hidden ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-600 marker:text-neutral-400 text-pretty">
                  {(exp.highlights ?? []).map((point, j) => (
                    <li key={j} className="pl-1">
                      <RichText text={point} />
                    </li>
                  ))}
                </ul>
                <ViewAll href={`/experience#role-${i}`}>{allPointsLabel(exp.description.length)}</ViewAll>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
    {/* lg+: one shared full-width panel under the row, so pointers use the whole
        tile width instead of sitting in a narrow column with empty space around. */}
    <div
      aria-live="polite"
      className={`hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none lg:grid ${
        active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="overflow-hidden">
        {active && open !== null && (
          <div className="mt-6 border-t border-dashed border-neutral-300 pt-5">
            <p className="mb-3 text-xs uppercase tracking-wide text-neutral-500">
              {active.position} · {active.company}
            </p>
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-x-8 gap-y-4">
              {(active.highlights ?? []).map((point, j) => (
                <li
                  key={j}
                  className="border-l border-neutral-300 pl-4 text-sm leading-relaxed text-neutral-600 text-pretty"
                >
                  <RichText text={point} />
                </li>
              ))}
            </ul>
            <ViewAll href={`/experience#role-${open}`}>{allPointsLabel(active.description.length)}</ViewAll>
          </div>
        )}
      </div>
    </div>
    </Fragment>
  );
}
