import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { posts } from "#site/content";
import Count from "@/components/ui/count";
import { experience, projects } from "@/lib/siteConfig";
import { sortPosts } from "@/lib/utils";
import ProjectBento from "@/components/ui/project-bento";
import Section from "@/components/ui/section";
import Divider from "@/components/ui/divider";
import GithubGraph from "@/components/ui/github-graph";

export default function HomeSections() {
  const allBlogs = sortPosts(posts.filter((post) => post.published));
  const blogs = allBlogs.slice(0, 3);

  return (
    <>
      <Divider />
      <Section className="py-12" aria-labelledby="home-experience">
        <h2
          id="home-experience"
          className="font-display text-2xl text-neutral-900 font-normal mb-6"
        >
          Experience
        </h2>
        <ol className="relative flex flex-col gap-6 border-l border-neutral-300 ml-5">
          {experience.map((exp, i) => (
            <li key={`${exp.company}-${exp.position}-${i}`} className="relative pl-8">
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
                  className=" shrink-0 border border-neutral-200"
                  unoptimized={exp.logo.startsWith("/")}
                />
                <div className="flex flex-1 min-w-0 flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <span className="text-neutral-900 transition-colors group-hover:text-blue-600">
                    {exp.position}
                    <span className="text-neutral-500"> · {exp.company}</span>
                  </span>
                  <span className="text-sm text-neutral-500 whitespace-nowrap tabular-nums">
                    {exp.duration}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
        <Link
          href="/experience"
          className="group mt-6 inline-flex items-center gap-1 text-sm text-neutral-600 transition-colors hover:text-blue-600"
        >
          View Details
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </Section>

      <GithubGraph />

      <Divider />
      <Section className="py-12" aria-labelledby="home-projects">
        <h2
          id="home-projects"
          className="font-display text-2xl text-neutral-900 font-normal mb-4"
        >
          Projects
          <Count n={projects.length} />
        </h2>
        <ProjectBento limit={4} />
        <Link
          href="/projects"
          className="group mt-6 inline-flex items-center gap-1 text-sm text-neutral-600 transition-colors hover:text-blue-600"
        >
          View All
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </Section>

      <Divider />
      <Section className="py-12" aria-labelledby="home-blogs">
        <h2
          id="home-blogs"
          className="font-display text-2xl text-neutral-900 font-normal mb-4"
        >
          Blogs
          <Count n={allBlogs.length} />
        </h2>
        <ul className="flex flex-col group/list">
          {blogs.map((post) => (
            <li key={post.slug} className="border-b border-neutral-200 last:border-b-0">
              <Link
                href={`/${post.slug}`}
                className="flex items-baseline justify-between gap-4 py-3 text-neutral-900 transition-colors group-hover/list:text-neutral-400 hover:!text-blue-600"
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
        {allBlogs.length > 3 && (
          <Link
            href="/blog"
            className="group mt-6 inline-flex items-center gap-1 text-sm text-neutral-600 transition-colors hover:text-blue-600"
          >
            View All
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        )}
      </Section>
    </>
  );
}
