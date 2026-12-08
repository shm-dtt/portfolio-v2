import { Data } from "@/lib/siteConfig";
import Link from "next/link";
import TwoColumnSection from "@/components/ui/two-column-section";
import { Newsreader } from "next/font/google";
import {
  React,
  Nextjs,
  TypeScript,
  Spring,
  Python,
  Java,
} from "@/components/icons/IconLibrary";
const newsreader = Newsreader({
  subsets: ["latin"],
  preload: true,
  display: "swap",
  weight: ["500"],
  style: ["italic"],
  fallback: ["Arial", "sans-serif"],
});
export default function Home() {
  const iconClassName = "w-4 h-4 inline-block align-middle -mt-0.5";

  return (
    <main className="flex flex-col my-4 leading-relaxed">
      <section className="flex flex-col py-6">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <p>Hi, I&apos;m {Data.firstName}.</p>
            <p className={`${newsreader.className} italic text-base mt-4`}>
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
              className="text-[#009FE0] hover:underline underline-offset-4"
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
      </section>
      <TwoColumnSection/>
    </main>
  );
}
