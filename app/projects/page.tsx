import { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import Section from "@/components/ui/section";
import Count from "@/components/ui/count";
import ProjectBento from "@/components/ui/project-bento";
import { projects } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Projects - Soham Dutta",
  description: "Interesting projects that I have worked on.",
};

export default function ProjectsPage() {
  return (
    <Section className="flex flex-col py-12">
      <Link
        href="/"
        className="flex w-fit items-center gap-1 text-sm text-neutral-500 transition-colors hover:text-blue-600"
      >
        <ChevronLeft size={16} /> Back
      </Link>
      <h1 className="font-display text-4xl md:text-5xl font-normal tracking-tight text-neutral-900 mt-6 mb-8">
        Projects
        <Count n={projects.length} />
      </h1>
      <ProjectBento />
    </Section>
  );
}
