import { Data } from "@/lib/siteConfig";
import Link from "next/link";
import { Gmail, XformerlyTwitter, GitHub, LinkedIn } from "@/components/icons/IconLibrary";

export default function Footer() {
  const socialLinks = [
    {
      name: "Email",
      url: Data.email,
      icon: <Gmail className="w-4 h-4 inline-block align-middle "/>,
    },
    {
      name: "GitHub",
      url: Data.links.github,
      icon: <GitHub className="w-4 h-4 inline-block align-middle "/>,
    },
    {
      name: "LinkedIn",
      url: Data.links.linkedin,
      icon: <LinkedIn className="w-4 h-4 inline-block align-middle "/>,
    },
    {
      name: "X",
      url: Data.links.twitter,
      icon: <XformerlyTwitter className="w-4 h-4 inline-block align-middle " />,
    },
  ];

  return (
    <footer id="contact" className="flex flex-col justify-center gap-4">
      <nav className="flex flex-wrap gap-x-4 gap-y-2 text-xs group-has-[[data-bento]]/page:hidden" aria-label="Social">
        {socialLinks.map((platform) => (
          <Link
            key={platform.name}
            href={platform.url}
            target="_blank"
            className="transition-colors text-neutral-600 hover:text-blue-600 flex flex-row items-center gap-1.5"
            aria-label={platform.name}
          >
            {platform.icon} {platform.name}
          </Link>
        ))}
      </nav>

      <section className="text-neutral-500 text-xs">
        <div>
          ({Data.version}) {Data.year}© {Data.firstName} {Data.lastName}
        </div>
      </section>
    </footer>
  );
}
