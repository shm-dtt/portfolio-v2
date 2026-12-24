import Link from "next/link";
import { cn } from "@/lib/utils";
import { socials } from "@/lib/socials";

/** Logo + name links from lib/socials.ts; shared by the footer and the home intro so they match. */
export default function SocialLinks({ className }: { className?: string }) {
  if (socials.length === 0) return null;
  return (
    <nav aria-label="Social" className={cn("flex flex-wrap gap-x-4 gap-y-2 text-xs", className)}>
      {socials.map(({ name, url, Icon }) => (
        <Link
          key={name}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-row items-center gap-1.5 text-neutral-600 transition-colors hover:text-blue-600"
        >
          <Icon className="inline-block h-4 w-4 align-middle" /> {name}
        </Link>
      ))}
    </nav>
  );
}
