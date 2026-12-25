import { Metadata } from "next";
import PageTitle from "@/components/ui/page-title";
import PageTransition from "@/components/layout/page-transition";
import { Tile, TileHeading } from "@/components/ui/bento";
import Section from "@/components/ui/section";
import Count from "@/components/ui/count";
import ProjectBento, { ProjectList } from "@/components/sections/project-bento";
import { miniProjects, projects } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Projects - Soham Dutta",
  description: "Over the years, I’ve worked on some fun and interesting ideas.",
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
        {miniProjects.length > 0 && (
          <Tile aria-labelledby="mini-projects">
            <TileHeading id="mini-projects">
              Other mini projects
            </TileHeading>
            <ProjectList items={miniProjects} />
          </Tile>
        )}
      </Section>
    </PageTransition>
  );
}
