import Section from "@/components/ui/section";
import HomeSections from "@/components/ui/home-sections";

export default function Home() {
  // data-bento marks the home page; the footer hides its socials here (see Footer.tsx)
  // because the Connect tile already shows them.
  return (
    <main data-bento className="flex flex-col leading-relaxed">
      <Section className="py-4 sm:py-6">
        <HomeSections />
      </Section>
    </main>
  );
}
