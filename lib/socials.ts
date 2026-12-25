import type { ComponentType, SVGProps } from "react";
import { Data } from "@/lib/site-config";
import { Gmail, GitHub, LinkedIn, XformerlyTwitter } from "@/components/icons/icon-library";

export type Social = {
  name: string;
  url: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Single-colour glyph (currentColor): drawn in the theme's strong neutral, blue on hover. */
  mono?: boolean;
};

const all: (Omit<Social, "url"> & { url?: string })[] = [
  { name: "Email", url: Data.email, Icon: Gmail },
  { name: "GitHub", url: Data.links.github, Icon: GitHub, mono: true },
  { name: "LinkedIn", url: Data.links.linkedin, Icon: LinkedIn },
  { name: "X", url: Data.links.twitter, Icon: XformerlyTwitter, mono: true },
];

/**
 * Social links shown in the home intro and the footer, in display order.
 * Only links that are set in siteConfig are included, so commenting one out
 * there removes it everywhere.
 */
export const socials = all.filter((s): s is Social => Boolean(s.url));
