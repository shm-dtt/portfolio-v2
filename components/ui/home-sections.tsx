import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { posts } from "#site/content";
import {
  Data,
  experience,
  orderedProjects,
  projects,
} from "@/lib/siteConfig";
import { cn, sortPosts } from "@/lib/utils";
import { LinkTile, Tile, TileHeading, TileLabel, ViewAll } from "@/components/ui/bento";
import GithubGraph from "@/components/ui/github-graph";
import Favicon from "@/components/ui/favicon";
import LocalTime, { SkyIcon } from "@/components/ui/local-time";
import ThemeGlobe from "@/components/ui/theme-globe";
import {
  React,
  Nextjs,
  TypeScript,
  Spring,
  Python,
  Java,
} from "@/components/icons/IconLibrary";
import { socials } from "@/lib/socials";
import { experienceTotalLabel } from "@/lib/experience-duration";

/*
 * Home page bento: 2 columns below lg (phones and tablets), 4 at lg.
 * Rows are grouped by theme and every breakpoint fills its rows without holes.
 *
 *   lg (4 cols)                                   < lg (2 cols)
 *   [ intro (3x2)                ][ based in ]    [ intro                 ]
 *   [                            ][ resume   ]    [ based in ][ resume    ]
 *   [ experience (4, timeline runs across)  ]     [ experience            ]
 *   [ projects (2)  ][ thoughts (2)       ]       [ projects              ]
 *   [ contributions (4)                   ]       [ thoughts              ]
 *                                                 [ contributions         ]
 *
 * The intro's social links replace the footer socials on this page (hidden
 * here); the tech stack is a sentence in the intro.
 */
// Matches the three posts shown in Thoughts, so the two lists sit level.
const MIN_HOME_PROJECTS = 3;

export default function HomeSections() {
  const allThoughts = sortPosts(posts.filter((post) => post.published));
  // Every pinned project is shown (at least MIN_HOME_PROJECTS; unpinned ones
  // fill in if fewer are pinned).
  const pinned = projects.filter((p) => p.pinned).length;
  const homeProjects = orderedProjects.slice(0, Math.max(pinned, MIN_HOME_PROJECTS));

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <IntroTile />
      <BasedInTile />
      <ResumeTile />

      <ExperienceTile />

      <Tile className="col-span-2" aria-labelledby="home-projects">
        <TileHeading id="home-projects" count={projects.length}>
          Projects
        </TileHeading>
        <ul className="flex flex-col group/list">
          {homeProjects.map((project) => (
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
                <span className="text-sm text-neutral-500 text-pretty">
                  {project.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <ViewAll href="/projects" />
      </Tile>

      {/*
       * Desktop: Thoughts shows as many posts as fit beside Projects.
       * - contain:size stops this tile's content from adding height to the row,
       *   so Projects alone sets it and Thoughts stretches to match.
       * - The list is a wrapping flex column: posts that don't fully fit wrap
       *   into a second column that overflow-hidden clips, so none show cut off.
       * Phones/tablets: tiles stack, so just show the latest three.
       */}
      <Tile className="col-span-2 lg:[contain:size]" aria-labelledby="home-thoughts">
        <TileHeading id="home-thoughts" count={allThoughts.length}>
          Thoughts
        </TileHeading>
        <ul className="group/list flex flex-col max-lg:[&>li:nth-child(n+4)]:hidden lg:min-h-0 lg:flex-1 lg:flex-wrap lg:overflow-hidden">
          {allThoughts.map((post) => (
            <li key={post.slug} className="w-full border-t border-neutral-200 first:border-t-0">
              <Link
                href={`/${post.slug}`}
                className="flex items-baseline justify-between gap-4 py-3 text-neutral-900 transition-colors group-has-[a:hover]/list:text-neutral-400 hover:!text-blue-600"
              >
                <span className="min-w-0 flex-1 text-pretty">{post.title}</span>
                <span className="text-sm text-neutral-500 whitespace-nowrap tabular-nums">
                  {new Date(post.date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <ViewAll href="/thoughts" />
      </Tile>

      <GithubGraph className="col-span-2 lg:col-span-4" />
    </div>
  );
}

// Small logos set inline in the intro's stack sentence.
const inlineIcon = "-mt-0.5 inline-block h-4 w-4 align-middle";

function IntroTile() {
  return (
    <Tile className="col-span-2 gap-6 overflow-hidden lg:col-span-3 lg:row-span-2">
      <div
        aria-hidden
        className="hatch pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-50 [mask-image:linear-gradient(to_left,black,transparent)]"
      />
      <h1 className="relative font-display text-[3rem] md:text-[3.25rem] leading-none tracking-tight text-neutral-900">
        <Greeting />
      </h1>
      <div className="relative mt-auto flex flex-col gap-4 leading-relaxed">
        <p>
          Passionate about building simple, useful products that solve everyday
          problems.
        </p>
        <p>
          {Data.position} at{" "}
          <Link
            href={Data.currentCompanyLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 transition-colors hover:text-blue-700"
          >
            {Data.currentCompany}
          </Link>
          , working with data and AI to serve personalized shopping experiences
          to millions of customers.
        </p>
        <p>
          Comfortable with designing interfaces using React{" "}
          <React className={inlineIcon} />, Next.js <Nextjs className={inlineIcon} /> to
          building backend systems in TypeScript <TypeScript className={inlineIcon} />,
          Python <Python className={inlineIcon} />, Java <Java className={inlineIcon} /> and
          Spring-Boot <Spring className={inlineIcon} />
        </p>
        <SocialLinks />
      </div>
    </Tile>
  );
}

/**
 * "<name> here, <random tagline>" from Data.taglines.
 *
 * The page is cached on the server, so the pick can't happen there (everyone
 * would get the same line until the cache refreshed). Instead every tagline is
 * rendered, a pre-paint script in the root layout sets <html data-tagline> to
 * a random index, and the CSS below hides all but that one: a new line on each
 * load, with no flash of a different one first. Without JS, the first shows.
 */
function Greeting() {
  const lines = Data.taglines;
  if (lines.length === 0) return <>Hi, I&apos;m {Data.firstName}!</>;
  const opt = (i: number) => `[data-tagline-option="${i}"]`;
  const css = [
    `html:not([data-tagline]) [data-tagline-option]:not(${opt(0)})`,
    ...lines.map((_, i) => `html[data-tagline="${i}"] [data-tagline-option]:not(${opt(i)})`),
  ].join(",");
  return (
    <>
      {Data.firstName} here,{" "}
      <em className="text-neutral-500">
        {lines.map((line, i) => (
          <span key={i} data-tagline-option={i}>
            {line}
          </span>
        ))}
      </em>
      {lines.length > 1 && <style>{`${css}{display:none}`}</style>}
    </>
  );
}

function SocialLinks() {
  if (socials.length === 0) return null;
  return (
    <ul aria-label="Social links" className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
      {socials.map(({ name, url, Icon }) => (
        <li key={name}>
          <Link
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-neutral-600 transition-colors hover:text-blue-600"
          >
            <Icon className="h-4 w-4 shrink-0" />
            {name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function BasedInTile() {
  // Without a Resume tile beside it, take its slot too (full row below lg,
  // both rows of the right column at lg) so the grid has no hole.
  return (
    <Tile
      aria-label="Location"
      className={cn(
        "overflow-hidden",
        !Data.links.resume && "col-span-2 lg:col-span-1 lg:row-span-2",
      )}
    >
      {/* Cropped into the top-right corner, like the Resume tile's page preview.
          Also the theme switch (see ThemeGlobe). */}
      <ThemeGlobe
        location={Data.coordinates}
        className="-top-10 -right-12 w-40 sm:-top-12 sm:-right-12 sm:w-48"
      />
      {/* The text overlaps the globe; let clicks through to it (nothing here is interactive). */}
      <div className="pointer-events-none relative">
        <TileLabel>Based in</TileLabel>
      </div>
      <div className="pointer-events-none relative mt-auto flex flex-col gap-2 pt-6">
        <p className="flex items-baseline gap-1.5">
          <LocalTime />
          <span className="text-xs text-neutral-500">IST</span>
          <SkyIcon />
        </p>
        <p className="flex items-center gap-1.5 text-sm text-neutral-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {Data.location}
        </p>
      </div>
    </Tile>
  );
}

function ExperienceTile() {
  return (
    // Below lg: vertical timeline. lg: full width, roles side by side with the
    // line running across the top (one equal column per role, however many).
    <Tile className="col-span-2 lg:col-span-4" aria-labelledby="home-experience">
      <TileHeading id="home-experience" count={experienceTotalLabel(experience)}>
        Experience
      </TileHeading>
      <ol className="relative ml-1 flex flex-col gap-6 border-l border-neutral-300 lg:mt-1 lg:ml-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:border-t lg:border-l-0">
        {experience.map((exp, i) => (
          <li key={`${exp.company}-${exp.position}-${i}`} className="relative pl-6 lg:pt-6 lg:pl-0">
            <span
              aria-hidden
              className={`absolute -left-[5px] top-3 h-[9px] w-[9px] border lg:-top-[5px] lg:left-0 ${
                i === 0
                  ? "border-blue-600 bg-blue-600"
                  : "border-neutral-400 bg-canvas"
              }`}
            >
              {i === 0 && (
                <span className="absolute -inset-px bg-blue-600 motion-safe:animate-ping" />
              )}
            </span>
            <Link
              href={exp.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3"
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
                <span className="text-neutral-900 transition-colors group-hover:text-blue-600">
                  {exp.position}
                  <span className="text-neutral-500"> · {exp.company}</span>
                </span>
                <span className="text-sm text-neutral-500 tabular-nums">
                  {exp.duration}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <ViewAll href="/experience" />
    </Tile>
  );
}

/** A document outline with "PDF" on it (lucide's file icon plus a label), in faint grey. */
function PdfIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      // Faint neutral grey like the rest of the site's chrome; a touch stronger on hover.
      className="text-neutral-200 transition-colors duration-300 group-hover:text-neutral-300"
      fill="none"
      stroke="currentColor"
      strokeWidth={1} strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <text x="12" y="17" textAnchor="middle" fontSize="5" fontWeight="700" fill="currentColor" stroke="none" fontFamily="inherit">
        PDF
      </text>
    </svg>
  );
}

/** File ID of a Google Drive share link (".../file/d/<id>/view"), or null for any other URL. */
function driveFileId(url: string) {
  return url.match(/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1] ?? null;
}

/**
 * First page of the resume from Drive's thumbnail service. It follows the
 * Drive file, so replacing the PDF in place (same link) updates it with no
 * rebuild, once the image optimizer's cache expires.
 */
function ResumePreview({ fileId }: { fileId: string }) {
  return (
    <Image
      src={`https://lh3.googleusercontent.com/d/${fileId}=w600`}
      alt=""
      // A4 at the requested width; h-auto keeps the real ratio if the page size changes.
      width={600}
      height={848}
      sizes="(min-width: 640px) 128px, 112px"
      // At night the page is inverted into dark paper with light text (hue-rotate
      // keeps the blue links blue); the wrapper screen-blends it, so its black
      // paper drops out to the tile colour and only the text shows.
      className="h-auto w-28 sm:w-32 dark:opacity-80 dark:hue-rotate-180 dark:invert"
    />
  );
}

function ResumeTile() {
  if (!Data.links.resume) return null;
  const fileId = driveFileId(Data.links.resume);
  return (
    <LinkTile
      href={Data.links.resume}
      label="View PDF"
      external
      note="Opens in Google Drive"
      // A Drive link gets a preview of the page, tucked into the top-right corner.
      // It fades out toward its edges like the Based in globe, so it melts into
      // the tile instead of sitting on it. Any other link keeps the PDF icon.
      watermark={fileId ? <ResumePreview fileId={fileId} /> : <PdfIcon />}
      watermarkClassName={
        fileId
          ? "top-3 -right-4 rotate-6 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-3 dark:mix-blend-screen [mask-image:radial-gradient(ellipse_at_50%_35%,black_30%,transparent_72%)]"
          : undefined
      }
    >
      Resume
    </LinkTile>
  );
}
