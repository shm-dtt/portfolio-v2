import Section from "@/components/ui/section";
import Card from "@/components/sections/experience-card";
import { experience } from "@/lib/site-config";
import { Metadata } from "next";
import PageTitle from "@/components/ui/page-title";
import PageTransition from "@/components/layout/page-transition";
import Count from "@/components/ui/count";
import { experienceTotalLabel } from "@/lib/experience-duration";

// Re-render daily so a "Present" role's total keeps counting up.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Experience - Soham Dutta",
  description: "My professional experience so far.",
};

const Experience: React.FC = () => {
  return (
    // Bento like home: header tile, then one tile per role, same gaps.
    <PageTransition>
      <Section className="flex flex-col gap-3 py-3">
        <PageTitle description={metadata.description as string}>
          Experience
          <Count n={experienceTotalLabel(experience)} />
        </PageTitle>
        {experience.map((exp, i) => (
          <Card key={`p_${i}`} i={i} {...exp} />
        ))}
      </Section>
    </PageTransition>
  );
};

export default Experience;
