import Section from "@/components/ui/section";
import Card from "@/components/ui/experience-card";
import { experience } from "@/lib/siteConfig";
import { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Experience - Soham Dutta",
  description: "My professional experience so far.",
};

const Experience: React.FC = () => {
  return (
    <Section className="flex flex-col py-12">
      <Link
        href="/"
        className="flex w-fit items-center gap-1 text-sm text-neutral-500 transition-colors hover:text-blue-600"
      >
        <ChevronLeft size={16} /> Back
      </Link>
      <h1 className="font-display text-4xl md:text-5xl font-normal tracking-tight text-neutral-900 mt-6 mb-2">
        Experience
      </h1>
      <div>
        {experience.map((exp, i) => (
          <Card key={`p_${i}`} i={i} {...exp} />
        ))}
      </div>
    </Section>
  );
};

export default Experience;
