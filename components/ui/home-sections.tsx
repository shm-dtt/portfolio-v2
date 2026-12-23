import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { posts } from "#site/content";
import { Data, experience, orderedProjects, projects } from "@/lib/siteConfig";
import { sortPosts } from "@/lib/utils";
import { LinkTile, Tile, TileHeading, TileLabel, ViewAll } from "@/components/ui/bento";
import GithubGraph from "@/components/ui/github-graph";
import LocalTime from "@/components/ui/local-time";
import {
  React,
  Nextjs,
  TypeScript,
  Spring,
  Python,
  Java,
  Gmail,
  GitHub,
  LinkedIn,
  XformerlyTwitter,
} from "@/components/icons/IconLibrary";

/*
 * Home page bento: 2 columns below lg (phones and tablets), 4 at lg.
 * Rows are grouped by theme and every breakpoint fills its rows without holes.
 *
 *   lg (4 cols)                                   < lg (2 cols)
 *   [ intro (2x2)   ][ based in ][ resume ]       [ intro                 ]
 *   [               ][ connect (2)        ]       [ based in ][ resume    ]
 *   [ experience (2)][ stack (2)          ]       [ connect  ][ stack     ]
 *   [ projects (2)  ][ blogs (2)          ]       [ experience            ]
 *   [ contributions (4)                   ]       [ projects              ]
 *                                                 [ blogs                 ]
 *                                                 [ contributions         ]
 *
 * Below lg, Experience (full width) can't sit beside Connect, so grid-flow-dense
 * pulls Stack up into that gap. At lg there are no gaps, so dense changes nothing.
 *
 * Connect replaces the footer socials and Resume replaces the navbar Resume
 * link on this page (both are hidden here).
 */
// Matches the three posts shown in Blogs, so the two lists sit level.
const MIN_HOME_PROJECTS = 3;

export default function HomeSections() {
  const allBlogs = sortPosts(posts.filter((post) => post.published));
  // Every pinned project is shown (at least MIN_HOME_PROJECTS; unpinned ones
  // fill in if fewer are pinned).
  const pinned = projects.filter((p) => p.pinned).length;
  const homeProjects = orderedProjects.slice(0, Math.max(pinned, MIN_HOME_PROJECTS));

  return (
    <div className="grid grid-flow-dense grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
      <IntroTile />
      <BasedInTile />
      <ResumeTile />
      <ConnectTile />

      <ExperienceTile />
      <StackTile />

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
       * Desktop: Blogs shows as many posts as fit beside Projects.
       * - contain:size stops this tile's content from adding height to the row,
       *   so Projects alone sets it and Blogs stretches to match.
       * - The list is a wrapping flex column: posts that don't fully fit wrap
       *   into a second column that overflow-hidden clips, so none show cut off.
       * Phones/tablets: tiles stack, so just show the latest three.
       */}
      <Tile className="col-span-2 lg:[contain:size]" aria-labelledby="home-blogs">
        <TileHeading id="home-blogs" count={allBlogs.length}>
          Blogs
        </TileHeading>
        <ul className="group/list flex flex-col max-lg:[&>li:nth-child(n+4)]:hidden lg:min-h-0 lg:flex-1 lg:flex-wrap lg:overflow-hidden">
          {allBlogs.map((post) => (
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
        <ViewAll href="/blog" />
      </Tile>

      <GithubGraph className="col-span-2 lg:col-span-4" />
    </div>
  );
}

function IntroTile() {
  return (
    <Tile className="col-span-2 gap-6 overflow-hidden lg:row-span-2 sm:p-8">
      <div
        aria-hidden
        className="hatch pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-50 [mask-image:linear-gradient(to_left,black,transparent)]"
      />
      <div className="relative flex flex-col gap-2">
        <h1 className="font-display text-5xl md:text-6xl leading-none tracking-tight text-neutral-900">
          Hi, I&apos;m {Data.firstName}.
        </h1>
        <p className="font-display italic text-2xl text-blue-600 mt-2">
          Crafting clean UIs and smooth user experiences.
        </p>
      </div>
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
      </div>
    </Tile>
  );
}

function BasedInTile() {
  return (
    <Tile aria-label="Location">
      <TileLabel>Based in</TileLabel>
      <div className="mt-auto flex flex-col gap-2 pt-6">
        <p className="flex items-baseline gap-1.5">
          <LocalTime />
          <span className="text-xs text-neutral-500">IST</span>
        </p>
        <p className="flex items-center gap-1.5 text-sm text-neutral-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {Data.location}
        </p>
      </div>
    </Tile>
  );
}

function ConnectTile() {
  const icon = "h-6 w-6";
  const links = [
    { name: "Email", url: Data.email, icon: <Gmail className={icon} /> },
    { name: "GitHub", url: Data.links.github, icon: <GitHub className={icon} /> },
    { name: "LinkedIn", url: Data.links.linkedin, icon: <LinkedIn className={icon} /> },
    { name: "X", url: Data.links.twitter, icon: <XformerlyTwitter className={icon} /> },
  ];
  // Same cell grid as the Stack tile: icons only when half-width (< lg).
  return (
    <Tile className="lg:col-span-2" aria-labelledby="home-connect">
      <TileHeading id="home-connect">Connect</TileHeading>
      <ul className="mt-auto grid grid-cols-2 gap-px border border-neutral-200 bg-neutral-200 lg:grid-cols-4">
        {links.map((l) => (
          <li key={l.name}>
            <Link
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              title={l.name}
              className="flex h-full items-center justify-center gap-2 bg-white px-2 py-3 text-sm text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-blue-600 lg:justify-start lg:px-3 lg:py-2.5"
            >
              {l.icon}
              <span className="sr-only lg:not-sr-only">{l.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

function ExperienceTile() {
  return (
    <Tile className="col-span-2" aria-labelledby="home-experience">
      <TileHeading id="home-experience">Experience</TileHeading>
      <ol className="relative ml-1 flex flex-col gap-6 border-l border-neutral-300">
        {experience.map((exp, i) => (
          <li key={`${exp.company}-${exp.position}-${i}`} className="relative pl-6">
            <span
              aria-hidden
              className={`absolute -left-[5px] top-3 h-[9px] w-[9px] border ${
                i === 0
                  ? "border-blue-600 bg-blue-600"
                  : "border-neutral-400 bg-[#f7f7f7]"
              }`}
            />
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

function StackTile() {
  const icon = "h-6 w-6";
  const stack = [
    { name: "React", icon: <React className={icon} /> },
    { name: "Next.js", icon: <Nextjs className={icon} /> },
    { name: "TypeScript", icon: <TypeScript className={icon} /> },
    { name: "Python", icon: <Python className={icon} /> },
    { name: "Java", icon: <Java className={icon} /> },
    { name: "Spring Boot", icon: <Spring className={icon} /> },
  ];
  return (
    <Tile className="lg:col-span-2" aria-labelledby="home-stack">
      <TileHeading id="home-stack">Stack</TileHeading>
      <p className="mb-5 hidden text-sm text-neutral-600 lg:block">
        Comfortable across the stack, from designing interfaces to building
        backend systems.
      </p>
      {/* Half-width below lg: icons only (names stay for screen readers/tooltips). */}
      <ul className="mt-auto grid grid-cols-3 gap-px border border-neutral-200 bg-neutral-200">
        {stack.map((s) => (
          <li
            key={s.name}
            title={s.name}
            className="flex items-center justify-center gap-2 bg-white px-2 py-3 text-sm text-neutral-700 lg:justify-start lg:px-3 lg:py-2.5"
          >
            {s.icon}
            <span className="sr-only truncate lg:not-sr-only">{s.name}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

function ResumeTile() {
  return (
    <LinkTile href={Data.links.resume} label="Resume" external note="Opens in Google Drive">
      View
    </LinkTile>
  );
}
