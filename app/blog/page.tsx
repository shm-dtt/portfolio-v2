import React from "react";
import Link from "next/link";
import { posts } from "#site/content";
import { isWithinOneWeek, sortPosts } from "@/lib/utils";
import { Metadata } from "next";

export const revalidate = 10800; // 3 hours

interface PostItems {
  slug: string;
  title: string;
  description?: string;
  date: string; // ISO date string
}

export const metadata: Metadata = {
  title: "Blogs - Soham Dutta",
  description: "All the interesting blogs that I have written.",
};

export default async function Blog() {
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
    {}
  );

  // Sort years in descending order
  const sortedYears = Object.keys(groupedPosts)
    .map(Number)
    .sort((a, b) => b - a);

  return (
    <div className="mb-24 mt-12 group">
      {sortedYears.map((year) => (
        <div key={year} className="flex items-start my-6">
          <div className="w-1/6 shrink-0 text-neutral-400 tabular-nums">{year}</div>

          <div className="space-y-3 w-full min-w-0">
            {groupedPosts[year].map((post) => {
              const formattedDate = new Date(post.date).toLocaleDateString(
                "en-IN",
                { day: "2-digit", month: "short" }
              );

              const showNewBadge = isWithinOneWeek(post.date);

              return (
                <div key={post.slug} className="w-full">
                  <Link
                    href={`/${post.slug}`}
                    className="flex items-baseline justify-between gap-4 text-white group-hover:text-neutral-400 hover:text-white transition-colors duration-200"
                  >
                    <span className="flex-1 min-w-0 text-pretty">
                      {post.title}
                      {showNewBadge && (
                        <span className="bg-neutral-700 text-xs py-1 px-2 ml-2 rounded-lg">
                          NEW
                        </span>
                      )}
                    </span>

                    <span className="text-sm text-neutral-400 whitespace-nowrap tabular-nums">
                      {formattedDate}
                    </span>
                  </Link>

                  <div className="border-t w-full border-neutral-800 mt-3"></div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
