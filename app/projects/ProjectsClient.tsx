import Section from "@/components/ui/section";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import Count from "@/components/ui/count";
import { projects } from "@/lib/siteConfig";
import ProjectBento from "@/components/ui/project-bento";

export default function ProjectsClient() {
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
