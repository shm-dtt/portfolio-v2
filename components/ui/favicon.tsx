import Image from "next/image";
import { GitHub } from "@/components/icons/icon-library";
import { faviconSrc, getFavicon } from "@/lib/project-icons";
import { cn } from "@/lib/utils";

function isGithub(href: string) {
  try {
    const host = new URL(href).hostname;
    return host === "github.com" || host === "www.github.com";
  } catch {
    return false;
  }
}

/**
 * A link's own favicon (see getFavicon), shown plain at the size given by
 * className. Renders nothing if the site has no usable icon.
 */
export default async function Favicon({ href, className }: { href: string; className?: string }) {
  // GitHub's own favicon is a fixed dark glyph that vanishes in dark mode, so use
  // the theme-aware GitHub icon from the socials instead (it follows currentColor).
  if (isGithub(href)) {
    return (
      <span aria-hidden className={cn("flex shrink-0 items-center justify-center text-neutral-900", className)}>
        <GitHub className="h-full w-full" />
      </span>
    );
  }
  // Resolved here only to know whether there is an icon at all (it's cached),
  // so a site without one leaves no empty gap.
  if (!(await getFavicon(href))) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center",
        className,
      )}
    >
      <Image src={faviconSrc(href)} alt="" width={32} height={32} unoptimized className="h-full w-full object-contain" />
    </span>
  );
}
