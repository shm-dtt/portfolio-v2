import Section from "@/components/ui/section";
import { posts } from "#site/content";
import { MDXContent } from "@/components/blog/mdx-components";
import ShareButton from "@/components/blog/share-button";
import PageTitle from "@/components/ui/page-title";
import PageTransition from "@/components/layout/page-transition";

import "../mdx.css";
import { HoverButton } from "@/components/ui/hover-button";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Data } from "@/lib/site-config";
import ScrollToTop from "@/components/layout/scroll-to-top";
import FloatingTocButton, {
  TocSidebar,
} from "@/components/blog/table-of-contents";

interface PostPageProps {
  params: Promise<{
    slug: string[];
  }>;
}

async function getPostFromParams(params: PostPageProps["params"]) {
  const prm = await params;
  const slug = prm?.slug?.join("/");
  const post = posts.find((post) => post.slugAsParams === slug);

  return post;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const post = await getPostFromParams(params);

  if (!post) {
    return {};
  }

  const ogSearchParams = new URLSearchParams();
  ogSearchParams.set("title", post.title);

  return {
    title: post?.title,
    description: post?.description,
    authors: {
      name: Data.fullName,
    },
    openGraph: {
      title: post?.title,
      description: post?.description,
      type: "article",
      url: post?.slug,
      images: [
        {
          url: `/api/og?${ogSearchParams.toString()}`,
          width: 1200,
          height: 630,
          alt: post?.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post?.title,
      description: post?.description,
      images: [`/api/og?${ogSearchParams.toString()}`],
    },
  };
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  return posts.map((post) => ({
    slug: post.slugAsParams.split("/"),
  }));
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPostFromParams(params);
  if (!post) {
    notFound();
  }
  return (
    <>
      {/* Bento like every other page. Left column: header tile (back, title,
        description, date / share) and the article tile, capped at reading
        width. From lg a sticky "On this page" tile sits on the right. */}
      <PageTransition>
        <Section className="py-3">
          <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-start">
            <div className="flex min-w-0 flex-col gap-3">
              <PageTitle
                back={{ href: "/thoughts", label: "Back to thoughts" }}
                description={post.description}
                footer={
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-neutral-500">
                    <div className="flex items-center gap-2">
                      <time dateTime={post.date} className="tabular-nums">
                        {new Date(post.date ?? "").toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </time>
                      <span aria-hidden>•</span>
                      <span>{post.metadata.readingTime + 1} min read</span>
                    </div>
                    <ShareButton title={post.title} link={post.slugAsParams} />
                  </div>
                }
              >
                {post.title}
              </PageTitle>
              <article className="prose prose-neutral dark:prose-invert min-w-0 max-w-none border border-neutral-300 bg-white p-4 sm:p-6 [&>div>*:first-child]:mt-0">
                <div className="max-w-[70ch]">
                  <MDXContent
                    code={post.body || ""}
                    components={{ HoverButton }}
                  />
                </div>
              </article>
            </div>
            <TocSidebar toc={post.toc} />
          </div>
        </Section>
      </PageTransition>
      <ScrollToTop />
      <FloatingTocButton toc={post.toc} />
    </>
  );
}
