import Section from "@/components/ui/section";
import React from "react";
import Link from "next/link";
import { posts } from "#site/content";
import { isWithinOneWeek, sortPosts } from "@/lib/utils";
import Count from "@/components/ui/count";
import { Metadata } from "next";
import PageTitle from "@/components/ui/page-title";
import PageTransition from "@/components/layout/page-transition";

export const revalidate = 10800; // 3 hours

interface PostItems {
  slug: string;
  title: string;
  description?: string;
  date: string; // ISO date string
}

export const metadata: Metadata = {
  title: "Thoughts - Soham Dutta",
  description: "Things I have been thinking about and writing down.",
};

export default async function Thoughts() {
  // Sort posts by date (newest first)
  const sortedPosts = sortPosts(posts.filter((post) => post.published));

  // Group posts by year
  const groupedPosts = sortedPosts.reduce(
    (groups: Record<number, PostItems[]>, post) => {
      const year = new Date(post.date).getFullYear();
      if (!groups[year]) groups[year] = [];
      groups[year].push(post);
      return groups;
    },
    {},
  );

  // Sort years in descending order
  const sortedYears = Object.keys(groupedPosts)
    .map(Number)
    .sort((a, b) => b - a);

  return (
    // Bento like home: header tile, then one tile per year, same gaps.
    <PageTransition>
      {/* flex-1 + the last tile's grow: on pages shorter than the screen the
        list tile stretches to meet the footer, so the gap above the footer stays
        12px instead of the leftover height collecting there (footer is mt-auto). */}
      <Section className="flex flex-1 flex-col gap-3 py-3">
        <PageTitle description={metadata.description as string}>
          Thoughts
          <Count n={sortedPosts.length} />
        </PageTitle>
        {/* One tile per year: year in a left column (above the list on phones),
          then title + description with the date on the right. */}
        <div className="group/list flex flex-1 flex-col gap-3">
          {sortedYears.map((year) => (
            <section
              key={year}
              aria-label={String(year)}
              className="grid grid-cols-1 content-start gap-2 border border-neutral-300 bg-white px-4 py-1 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:px-6 sm:py-3 last:grow"
            >
              <h2 className="pt-3 font-display text-2xl leading-none text-neutral-500 tabular-nums sm:sticky sm:top-6 sm:self-start">
                {year}
              </h2>

              <ul className="min-w-0">
                {groupedPosts[year].map((post) => {
                  const formattedDate = new Date(post.date).toLocaleDateString(
                    "en-IN",
                    { day: "2-digit", month: "short" },
                  );
                  const showNewBadge = isWithinOneWeek(post.date);

                  return (
                    <li
                      key={post.slug}
                      className="border-t border-neutral-200 first:border-t-0"
                    >
                      <Link
                        href={`/${post.slug}`}
                        transitionTypes={["nav-forward"]}
                        className="group flex items-baseline justify-between gap-6 py-3 transition-colors duration-200"
                      >
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="text-pretty text-neutral-900 transition-colors group-has-[a:hover]/list:text-neutral-400 group-hover:!text-blue-600">
                            {post.title}
                            {showNewBadge && (
                              <span className="border border-blue-600/20 bg-blue-100 text-blue-700 text-xs py-0.5 px-2 ml-2">
                                NEW
                              </span>
                            )}
                          </span>
                          {post.description && (
                            <span className="text-pretty text-sm text-neutral-500">
                              {post.description}
                            </span>
                          )}
                        </span>

                        <span className="text-sm text-neutral-500 whitespace-nowrap tabular-nums">
                          {formattedDate}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </Section>
    </PageTransition>
  );
}
