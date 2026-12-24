import { Metadata } from "next";
import PageTitle from "@/components/ui/page-title";
import PageTransition from "@/components/layout/page-transition";
import Section from "@/components/ui/section";
import Count from "@/components/ui/count";
import ProjectBento from "@/components/sections/project-bento";
import { projects } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Projects - Soham Dutta",
  description: "Interesting projects that I have worked on.",
};

export default function ProjectsPage() {
  return (
    // Bento like home: header tile, then the project tiles, same gaps.
    <PageTransition>
      <Section className="flex flex-col gap-3 py-3">
        <PageTitle description={metadata.description as string}>
          Projects
          <Count n={projects.length} />
        </PageTitle>
        <ProjectBento />
      </Section>
    </PageTransition>
  );
}
