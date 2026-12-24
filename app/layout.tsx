import type { Metadata } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import Section from "@/components/ui/section";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { Data, siteUrl } from "@/lib/site-config";
import { themeScript } from "@/lib/theme";
const dm_sans = DM_Sans({
  subsets: ["latin"],
  preload: true,
  display: "swap",
  weight: ["400", "500", "700"],
  fallback: ["Arial", "sans-serif"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

// Everything job-related comes from siteConfig, so a role change only needs an edit there.
const role = `${Data.position} at ${Data.currentCompany}`;

export const metadata: Metadata = {
  title: `${Data.fullName} - ${role}`,
  description: `${role} in ${Data.location}, working with data and AI to serve personalized shopping experiences to millions of customers.`,
  metadataBase: new URL(siteUrl),
  authors: [{ name: Data.fullName, url: siteUrl }],
  creator: Data.fullName,
  // No title/description here: each page's own title and description fill them in.
  // Pages that set their own `openGraph` (posts) replace this object entirely.
  openGraph: {
    type: "website",
    siteName: Data.fullName,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
};

// schema.org Person, so search engines know who runs the site and where they work.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: Data.fullName,
  url: siteUrl,
  jobTitle: Data.position,
  worksFor: {
    "@type": "Organization",
    name: Data.currentCompany,
    url: Data.currentCompanyLink,
  },
  homeLocation: { "@type": "Place", name: Data.location },
  sameAs: [Data.links.linkedin, Data.links.github, Data.links.twitter].filter(Boolean),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // data-theme is set before first paint by the script below, so it differs
    // from the server HTML on purpose.
    <html
      lang="en"
      className="scroll-smooth scroll-pt-10"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Light by day, dark by night where I live (see lib/theme.ts). */}
        <script dangerouslySetInnerHTML={{ __html: themeScript(...Data.coordinates) }} />
        {/* Which home tagline to show this load (see Greeting in home-sections.tsx). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.dataset.tagline=Math.floor(Math.random()*${Data.taglines.length})`,
          }}
        />
      </head>
      <body
        className={`${dm_sans.className} ${instrumentSerif.variable} md:text-base text-sm text-neutral-800`}
      >
        <div className="group/page relative isolate mx-auto flex min-h-screen max-w-5xl flex-col border-x border-neutral-300">
          {/* The nav is the first bento tile on every page (see Navbar.tsx). */}
          <Section className="pt-3">
            <Navbar />
          </Section>
          {children}
          {/* The footer is the last block; mt-auto keeps it at the bottom of short pages. */}
          <Section className="mt-auto pb-3">
            <Footer />
          </Section>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
