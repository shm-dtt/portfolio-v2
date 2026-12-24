import type { NextConfig } from "next";
import { Data } from "@/lib/site-config";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.licdn.com",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        // Google Drive thumbnails: the Resume tile's page preview.
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/d/**",
      },
    ],
  },
  redirects: async () => {
    return [
      ...(Data.links.resume
        ? [{ source: "/resume", destination: Data.links.resume, permanent: true }]
        : []),
      {
        // Posts moved from /blog to /thoughts. Keep this permanent redirect so
        // old links and search rankings carry over to the new URLs.
        source: "/blog/:slug*",
        destination: "/thoughts/:slug*",
        permanent: true,
      },
      {
        // Browsers handle HTTP redirects to mailto: inconsistently, so send
        // people to the contact links in the footer instead.
        source: "/contact",
        destination: "/#contact",
        permanent: false,
      },
    ];
  },
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  allowedDevOrigins: ["local-origin.dev", "*.local-origin.dev", "192.168.1.9", "192.168.*.*"],
};

export default nextConfig;
