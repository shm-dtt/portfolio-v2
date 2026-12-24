import Section from "@/components/ui/section";
import { Home, ScrollText } from "lucide-react";
import Link from "next/link";

export default function NotFound({ homeLink = "/" }: { homeLink?: string }) {
  const Icon = homeLink === "/thoughts" ? ScrollText : Home;
  const text = homeLink === "/thoughts" ? "Thoughts" : "Home";

  return (
    <Section className="py-12">
      <div className="text-center w-full flex flex-col items-center">
        {/* Large 404 */}
        <div className="mb-8">
          <h1 className="font-display text-7xl font-normal mb-4">404</h1>
          <div className="w-24 h-1 bg-blue-600 mx-auto"></div>
        </div>

        {/* Quirky message */}
        <div className="mb-8">
          <p className="text-lg md:text-xl mb-4">
            Nothing to see here. Move along, citizen.
          </p>
          <p className="text-neutral-500">
            I got hungry and I ate the page, so the page you&apos;re looking for
            doesn&apos;t exist!
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href={homeLink} className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors">
            <Icon className="w-4 h-4" />
            Go to {text}
          </Link>
        </div>
      </div>
    </Section>
  );
}
