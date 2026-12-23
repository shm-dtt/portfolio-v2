import Image from "next/image";
import { faviconSrc, getFavicon } from "@/lib/project-icons";
import { cn } from "@/lib/utils";

/**
 * A link's own favicon (see getFavicon), shown plain at the size given by
 * className. Renders nothing if the site has no usable icon.
 */
export default async function Favicon({ href, className }: { href: string; className?: string }) {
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
