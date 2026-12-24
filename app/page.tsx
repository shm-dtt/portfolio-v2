import Section from "@/components/ui/section";
import PageTransition from "@/components/layout/page-transition";
import HomeSections from "@/components/home/home-sections";

// Re-render daily so the Experience total keeps counting up for a "Present" role.
export const revalidate = 86400;

export default function Home() {
  // data-bento marks the home page; the footer hides its socials here (see Footer.tsx)
  // because the intro tile already shows them.
  return (
    <PageTransition>
      <main data-bento className="flex flex-col leading-relaxed">
        {/* Top padding matches the bento gap, so the nav tile reads as part of the grid. */}
        <Section className="py-3">
          <HomeSections />
        </Section>
      </main>
    </PageTransition>
  );
}
