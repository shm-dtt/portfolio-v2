import type { Metadata } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Section from "@/components/ui/section";
import Divider from "@/components/ui/divider";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { Data, siteUrl } from "@/lib/siteConfig";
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

export const metadata: Metadata = {
  title: "Soham Dutta - Full Stack Developer",
  description: `I am a Full Stack Developer, currently working at ${Data.currentCompany} as a ${Data.position} in ${Data.location}.`,
  metadataBase: new URL(siteUrl),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth scroll-pt-10">
      <body
        className={`${dm_sans.className} ${instrumentSerif.variable} md:text-base text-sm text-neutral-800`}
      >
        <div className="group/page relative isolate mx-auto flex min-h-screen max-w-5xl flex-col border-x border-neutral-300">
          <Section className="py-6">
            <Navbar />
          </Section>
          <Divider />
          {children}
          <Divider />
          <Section className="flex-1 py-6">
            <Footer />
          </Section>
        </div>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
