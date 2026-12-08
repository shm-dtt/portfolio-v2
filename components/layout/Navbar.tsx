"use client";
import { Data } from "@/lib/siteConfig";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HoverButton } from "../ui/hover-button";

interface NavItem {
  label: string;
  href: string;
  isExternal?: boolean;
  exactMatch?: boolean;
  hidden?: boolean; // tab kept in code but not shown
}

const Navbar: React.FC = () => {
  const pathname = usePathname();

  const navItems: NavItem[] = [
    { label: "Resume", href: Data.links.resume, isExternal: true },
    { label: "Experience", href: "/experience", hidden: true },
    { label: "Projects", href: "/projects", hidden: true },
    { label: "Blog", href: "/blog", hidden: true },
    { label: "About", href: "/", exactMatch: true },
  ];

  const isActive = (item: NavItem): boolean => {
    if (item.exactMatch) {
      return pathname === item.href;
    }
    return pathname.startsWith(item.href);
  };

  const getLinkClassName = (item: NavItem): string => {
    return `transition-colors hover:text-neutral-900 ${isActive(item) ? "text-neutral-900" : "text-neutral-500"}`;
  };

  return (
    <div>
      <nav className="flex flex-wrap justify-end gap-x-4 gap-y-1 text-sm leading-6 md:text-base" aria-label="Main">
        {navItems.filter((item) => !item.hidden).map((item) => (
          <Link
            key={item.label}
            href={item.href}
            target={item.isExternal ? "_blank" : undefined}
            rel={item.isExternal ? "noopener noreferrer" : undefined}
            className={getLinkClassName(item)}
          >
            <HoverButton text={item.label} />
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Navbar;
