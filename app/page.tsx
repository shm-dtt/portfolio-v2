import { Data } from "@/lib/siteConfig";
import Link from "next/link";
import Section from "@/components/ui/section";
// import GithubGraph from "@/components/ui/github-graph";
import HomeSections from "@/components/ui/home-sections";
import {
  React,
  Nextjs,
  TypeScript,
  Spring,
  Python,
  Java,
} from "@/components/icons/IconLibrary";
export default function Home() {
  const iconClassName = "w-4 h-4 inline-block align-middle -mt-0.5";

  return (
    <main className="flex flex-col leading-relaxed">
      <Section className="flex flex-col py-12">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-5xl md:text-6xl leading-none tracking-tight text-neutral-900">
              Hi, I&apos;m {Data.firstName}.
            </h1>
            <p className="font-display italic text-2xl text-blue-600 mt-2">
              Crafting clean UIs and smooth user experiences.
            </p>
            <p>
              Passionate about building simple, useful products that solve
              everyday problems.
            </p>
          </div>
          <p>
            Working with data and AI, serving personalized shopping experience to millions of customers at{" "}
            <Link
              href={Data.currentCompanyLink}
              target="_blank"
              className="text-[#0087c1] underline decoration-[#0087c1]/30 underline-offset-4 hover:decoration-[#0087c1] transition-colors"
              aria-label="Visit Albertsons"
            >
              {Data.currentCompany}
            </Link>
          </p>

          <p>
            Comfortable across the stack - from designing interfaces using React{" "}
            <React className={iconClassName} />, Next.js{" "}
            <Nextjs className={iconClassName} /> to building backend systems in
            TypeScript <TypeScript className={iconClassName} />, Python{" "}
            <Python className={iconClassName} />, Java{" "}
            <Java className={iconClassName} /> and Spring-Boot{" "}
            <Spring className={iconClassName} />
          </p>
        </div>
      </Section>
      {/* <GithubGraph /> */}
      <HomeSections />
    </main>
  );
}
