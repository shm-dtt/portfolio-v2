"use client";
import { Data } from "@/lib/siteConfig";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { HoverButton } from "../ui/hover-button";

interface NavItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

const navItems: NavItem[] = [
  { label: "Experience", href: "/experience" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "Resume", href: Data.links.resume, isExternal: true },
];

const Navbar: React.FC = () => {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <div className="flex items-center justify-between gap-4">
      <Link
        href="/"
        aria-label={`${Data.fullName}, home`}
        aria-current={isHome ? "page" : undefined}
        className="group flex items-center gap-2.5"
      >
        <Image
          src="/favicon.ico"
          alt=""
          width={32}
          height={32}
          unoptimized
          preload
          className="h-8 w-8 transition-transform duration-700 ease-out group-hover:rotate-90"
        />
      </Link>

      <nav
        className="flex items-center gap-x-4 text-sm leading-6 md:text-base"
        aria-label="Main"
      >
        {/* On home the Resume tile covers this link, so drop it there. */}
        {navItems
          .filter((item) => !(isHome && item.href === Data.links.resume))
          .map((item) => {
            const active = !item.isExternal && pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                target={item.isExternal ? "_blank" : undefined}
                rel={item.isExternal ? "noopener noreferrer" : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex items-center transition-colors hover:text-neutral-900 ${
                  active ? "text-neutral-900" : "text-neutral-500"
                }`}
              >
                <HoverButton text={item.label} />
                {item.isExternal && (
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                )}
              </Link>
            );
          })}
      </nav>
    </div>
  );
};

export default Navbar;
