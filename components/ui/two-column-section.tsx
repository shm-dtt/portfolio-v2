import Link from "next/link";
import { useMemo } from "react";
import { BUILDING } from "@/lib/siteConfig";
import { posts } from "#site/content";

export default function TwoColumnSection() {
  const writingContent = useMemo(
    () =>
      posts
        .toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 2),
    []
  );

  return (
    <div className="py-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-6">
        {/* Building Column */}
        <div className="flex flex-col gap-6">
          <h2 className="font-display text-2xl text-neutral-900 font-normal">Building.</h2>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Link
                href={BUILDING.link}
                target="_blank"
                className="my-underline w-fit"
              >
                {BUILDING.name}
              </Link>
              <p className="text-neutral-500 text-sm mt-1">
                {BUILDING.description}
              </p>
              {/* <Image
                src="/image.png"
                alt="Wallendar"
                width={100}
                height={100}
                className="w-full h-auto mb-2"
              /> */}
            </div>
          </div>
        </div>

        {/* Writing Column */}
        <div className="flex flex-col gap-6">
          <h2 className="font-display text-2xl text-neutral-900 font-normal">Writing.</h2>
          <div className="flex flex-col gap-6">
            {writingContent.map((item) => (
              <div key={item.slug} className="flex flex-col gap-2">
                <Link href={`/${item.slug}`} className="my-underline w-fit">
                  {item.title}
                </Link>
                <p className="text-neutral-500 text-sm mt-1">
                  {item.description}
                </p>
              </div>
            ))}
            <div className="flex flex-col gap-2">
              <Link
                href="/blog"
                className="my-underline w-fit"
              >
                All Blogs
              </Link>
              <p className="text-neutral-500 text-sm mt-1">
                Infrequent thoughts on coding, design, and life.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
