/**
 * Every link except `portfolio` is optional: comment one out and whatever shows
 * it disappears too (social links, Resume tile, Contributions graph,
 * footer "last updated").
 */
type SiteData = {
  version: string;
  firstName: string;
  lastName: string;
  fullName: string;
  year: number;
  currentCompany: string;
  currentCompanyLink: string;
  position: string;
  location: string;
  /** [latitude, longitude] of `location`; marks it on the Based in globe. */
  coordinates: [number, number];
  /**
   * Home page heading: "<firstName> here, <tagline>". A random one shows first,
   * then they rotate every few seconds with a letter-by-letter fade (see
   * components/ui/tagline-fade.tsx). Leave it empty for a plain
   * "Hi, I'm <firstName>!".
   */
  taglines: string[];
  email?: string;
  links: {
    portfolio: string;
    twitter?: string;
    linkedin?: string;
    github?: string;
    /**
     * A Google Drive share link also shows a preview of the first page on the
     * Resume tile (the file must be shared as "Anyone with the link").
     */
    resume?: string;
    /** This site's GitHub repo; powers "last updated" in the footer. */
    source?: string;
  };
};

export const Data: SiteData = {
  version: "v4",
  firstName: "Soham",
  lastName: "Dutta",
  fullName: "Soham Dutta",
  year: new Date().getFullYear(),
  currentCompany: "Albertsons",
  currentCompanyLink: "https://www.albertsonscompanies.com/about-aci/overview/default.aspx",
  position: "Software Engineer",
  location: "Bengaluru, India",
  coordinates: [12.9716, 77.5946],
  taglines: [
    "and I care about pixels and semicolons.",
    "open to SDE 1-2 opportunities.",
    "building something nobody asked for.",
    "solving my problems with code.",
    "probably asleep if this page is dark.",
  ],
  email: "mailto:sohamdutta2001@gmail.com",
  links: {
    // Canonical host: the bare domain redirects to www.
    portfolio: "https://www.sohamdutta.in",
    // twitter: "https://twitter.com/shm_dtt",
    linkedin: "https://www.linkedin.com/in/shm-dtt",
    github: "https://github.com/shm-dtt",
    resume:
      "https://drive.google.com/file/d/1qAFE4F0gICqyKKE63k_3b8sDt-m6ySGH/view?usp=drive_link",
    source: "https://github.com/shm-dtt/portfolio-v2",
  },
};

/** Absolute site origin (no trailing slash), used for metadataBase, sitemap and robots. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL ?? Data.links.portfolio
).replace(/\/$/, "");

// Set `pinned: true` on a project to show it on the home page. Every pinned project is
// shown (in array order); if fewer than two are pinned, unpinned ones fill in.
export type Project = {
  name: string;
  year: number;
  description: string;
  /** One sentence, shown in the home page's Projects tile. */
  shortDescription: string;
  techUsed: string[];
  link: string;
  image?: string;
  pinned?: boolean;
  /** Small side project: shown under "Other mini projects" on the projects page. */
  mini?: boolean;
};

export const projects: Project[] = [
  {
    name: "BillMint",
    shortDescription: "A simple invoice maker for small businesses in India with live PDF preview.",
    year: 2026,
    description:
      "A simple invoice maker for small businesses in India. Fill in a form, see the PDF update as you type, and download it. It also keeps your invoice numbers in order and remembers your customers.",
    techUsed: ["NextJS", "TypeScript", "Tailwind CSS", "Supabase", "Upstash Redis", "pdfmake"],
    link: "https://billmint.vercel.app/",
    pinned: true,
  },
  {
    name: "Wardrobe",
    shortDescription: "A personal digital wardrobe that mixes outfits from your clothing photos.",
    year: 2026,
    description:
      "A personal digital wardrobe. Upload a clothing photo, the background is removed in the browser, and a swipe-based dresser mixes outfits.",
    techUsed: ["NextJS", "TypeScript", "Neon Postgres", "Drizzle", "Vercel Blob"],
    link: "https://wardrobe.sohamdutta.in/",
  },
  {
    name: "Spotify Wrapped",
    shortDescription: "A custom card maker styled after Spotify Wrapped 2026.",
    year: 2026,
    description:
      "A custom card maker styled after the Spotify Wrapped 2026 design. Build your own shareable recap cards.",
    techUsed: ["HTML", "JavaScript", "Spotify API", "Vercel"],
    link: "https://shm-spotify-wrapped-2026.vercel.app/",
    mini: true,
  },
  {
    name: "Spotify Status",
    shortDescription: "A live now-playing widget showing what I'm listening to on Spotify.",
    year: 2025,
    description:
      "A live now-playing widget that shows what I'm listening to on Spotify, with the track & artist (also powers the \"listening to\" line on my home page).",
    techUsed: ["NextJS", "Spotify API"],
    link: "https://shmdtt-spotify.vercel.app",
    mini: true,
  },
  {
    name: "Claude Usage",
    shortDescription: "A VS Code extension showing your Claude usage credits in the status bar.",
    year: 2026,
    description:
      "VS Code extension that shows your monthly Claude usage credits in the status bar, with warnings at 80% and 95%.",
    techUsed: ["VS Code API", "JavaScript"],
    link: "https://github.com/shm-dtt/claude-vscode",
    mini: true,
  },
  {
    name: "Wallendar",
    shortDescription: "A web app that turns your images into calendar desktop wallpapers.",
    year: 2025,
    description:
      "A Web-app to transform your images into calendar desktop wallpapers.",
    techUsed: ["NextJS", "Zustand", "shadcn/ui"],
    link: "https://wallendar.vercel.app/",
    pinned: true,
  },
  {
    name: "KeyTones",
    shortDescription: "A fast, free tool to extract color palettes from images.",
    year: 2025,
    description:
      "Fast and free tool to extract color palettes from images",
    techUsed: ["NextJS", "Tailwind CSS", "shadcn/ui"],
    link: "https://keytones.vercel.app",
    mini: true
  },
  {
    name: "Chroma-Vue",
    shortDescription: "A video color timeline generator built from each frame's average color.",
    year: 2025,
    description:
      "A fast video color timeline generator that extracts the average color from each frame.",
    techUsed: ["Python", "FFmpeg", "Docker"],
    link: "https://github.com/shm-dtt/chroma-vue",
    mini: true,
  },
  {
    name: "Marquer",
    shortDescription: "A browser extension to share bookmark tabs and folders with anyone.",
    year: 2025,
    description:
      "Browser extension/add-on to share bookmark tab/folders/sub-folders with anyone.",
    techUsed: ["HTML", "CSS", "JavaScript", "Manifest V3"],
    link: "https://marquer.vercel.app",
    mini: true,
  },
  {
    name: "Nest",
    shortDescription: "A web app for finding the best spot for your Wi-Fi router.",
    year: 2025,
    description: "Web App for finding the best spot for your Wi-Fi router.",
    techUsed: ["NextJS", "Tailwind CSS", "TypeScript"],
    link: "https://wifi-nest.vercel.app/",
    pinned: true,
  },
  {
    name: "Envoy",
    shortDescription: "An email tool for sending, scheduling and tracking emails across timezones.",
    year: 2024,
    description:
      "Email management tool enabling sending, scheduling, and tracking emails across timezones, ensuring seamless email management and real-time email notifications upon reading.",
    techUsed: ["Spring Boot", "Java", "MySQL", "Quartz Scheduler"],
    link: "https://github.com/shm-dtt/envoy",
  },
  {
    name: "Blog On",
    shortDescription: "A full-stack blog app with TensorFlowJS sentiment prediction.",
    year: 2023,
    description:
      "Blog On is a full-stack web application that allows users to create, read, update, and delete blog posts. The application also uses TensorFlowJS to predict the sentiment of the blog post and to identify a human user during registration.",
    techUsed: [
      "React JS",
      "Express JS",
      "Node JS",
      "MongoDB",
      "TensorFlowJS",
      "AWS S3",
    ],
    link: "https://shm-blog-app.onrender.com/",
  },
  {
    name: "YT Playlist Duration",
    shortDescription: "A Chrome extension showing total and average time of YouTube playlists.",
    year: 2023,
    description:
      "A Chrome-based JavaScript application to display the total time of a YT playlist, average time, and playback speed variations for YouTube playlists. This extension is available on the Chrome Web Store. ",
    techUsed: ["HTML", "CSS", "JavaScript", "Manifest V3"],
    link: "https://chromewebstore.google.com/detail/youtube-playlist-duration/bpojpijaddmjkblcbkhnhhgjecmfmgil",
  },
  {
    name: "Brain Games",
    shortDescription: "A collection of brain games testing memory, attention and problem-solving.",
    year: 2023,
    description:
      "A collection of brain games that test your memory, attention, and problem-solving skills. The application is built using React JS and Firebase for authentication and data storage.",
    techUsed: ["React JS", "Firebase", "CSS"],
    link: "https://shm-brain-games.netlify.app/",
  },
];

// Pinned projects first, otherwise original order (stable sort).
export const mainProjects = projects.filter((p) => !p.mini);
// Newest first; projects from the same year keep their order above (stable sort).
export const miniProjects = projects.filter((p) => p.mini).sort((x, y) => y.year - x.year);

export const orderedProjects = [...projects].sort(
  (a, b) => Number(!!b.pinned) - Number(!!a.pinned),
);

export const experience = [
  {
    company: "Albertsons",
    link: "https://www.albertsonscompanies.com/about-aci/overview/default.aspx",
    logo: "/images/logos/aci.png",
    position: "Software Engineer",
    duration: "Jan 2026 - Present",
    description: [
      "**Unblocked a 2.5-week production deployment blocker** (OOMKilled crash-loops) by serving a pre-built bundle via multi-stage Docker instead of a dev server, **cutting pod memory 95%+ in every environment (prod 4.88 GB to ~85 MB)**.",
      "Hardened the build: removed ~13 unused packages, disabled prod source maps, capped Node heap, and enabled **one build for every environment** via server-injected config.",
      "Co-built the **multi-step approval workflow** (React + Spring WebFlux) gating customer-facing changes at page, slot and strategy level, with LDAP approvers and an audit trail.",
      "Engineered **safe rollback on denial**, restoring the previous version with an optimistic version check so newer edits are never overwritten.",
      "Built **SLA-breach escalation** for stalled approvals and a **real-time SSE notification feed**, replacing polling.",
      "Delivered **granular RBAC** for audit-compliant, role-based access for **100+ users**: 26 Liquibase migrations, API-enforced write permissions, and environment-aware authorization with unit tests.",
      "Automated **experiment replication across environments**, removing manual duplication and keeping experiments in sync with consistent IDs.",
      "Automated release tagging, deployments and rollback generation through a **unified YAML workflow**, cutting manual effort and release errors.",
      "**Halved dashboard load time (7.4 s to 3.7 s)** and cut initial download from 8.4 MB to 3.9 MB with lazy-loaded tabs and parallel permission/config fetching; startup bundles dropped from ~2.8 MB to ~1.5 MB (benchmarked on throttled network).",
      "Added **permission- and feature-flag-aware background preloading and data warming** for 9 tabs, so tab switches fall from up to 1.2 s to ~160 ms, matching the old load-everything build with no cost to first paint.",
      "Shrank the bundle by **migrating 184 files from FontAwesome to Lucide**, replacing Ant Design, and removing both libraries plus ~8 other unused dependencies; total JS shipped fell from 8.9 MB to 7.5 MB.",
      "Split a **3,000-line utility file into 8 tested modules (-92%)** and deleted **~170 unused files** (dead overlays, modals, SCSS), consolidating 4 duplicate modals into one, with zero behavioural change.",
      "Grew the test suite **from 11 to 312 test files (~28x)**, now **4,257 passing tests with 0 failures**, plus 175 backend tests; verified pixel-parity across all 23 screens before shipping.",
      "Shipped **drag-and-drop experiment prioritisation**, a **tag validator** that checks targeting against the backend pre-launch, and other launch tooling.",
      "Built a **LangGraph conversational assistant with human-in-the-loop validation** to simplify targeting-rule creation.",
      "Enabled preference-driven personalization by integrating **Adobe AEM** with backend services and the decisioning engine.",
      "Streamlined access provisioning by integrating **ServiceNow** with the experimentation platform, reducing manual coordination and improving request traceability.",
      "Delivered **~1,060 commits across front end and backend** in ~10 months, owning work from UI to API to database to deployment."
    ],
    highlights: [
      "Cut prod pod memory **98%** (4.88 GB to ~85 MB), ending crash-loops",
      "Shipped approvals and **RBAC** giving **100+ users** audit-compliant governance",
      "**2x faster** dashboard load (7.4 s to 3.7 s); tab switches ~160 ms",
    ],
    techUsed: ["Spring Boot", "React", "JavaScript", "MySQL", "K8s"],
  },
  {
    company: "NOKIA",
    link: "https://www.nokia.com/",
    logo: "/images/logos/nokia.jpg",
    position: "Applied R&D Software Engineer",
    duration: "July 2024 - Jan 2026",
    description: [
      "Delivered scalable automation solutions for Airtel, T-Mobile and VodafoneThree's network infrastructure as part of Nokia's R&D team.",
      "Owned, built and maintained a Python-based automation system for brownfield config extraction **across 32 data centers**, **reducing manual effort by 94%**.",
      "Automated network service record cleanup, **improving performance by 35%** in Airtel's production environment and significantly reducing backup storage costs.",
      "Automated deployment upgrades for **50 sites** across India, **reducing time per site from 1.5 hrs to 40 mins**.",
      "Empowered the customer team to **gain a 10% workflow boost** by automating network-device config migration across software releases using custom SQL commands.",
      "Developed 10 production-ready network service templates using Jinja2, improving automation efficiency and framework reliability.",
      "**Accelerated production issue resolution by 30%** with 13 shell scripts that streamline CRD life-cycle management in Kubernetes.",
      "Implemented a React-based Excel validation utility **used by 50+ engineers**, preventing recurring special-character issues that previously caused multiple production rollbacks.",
      "Engineered an enterprise-grade VPN automation tool with encrypted credential storage and TOTP 2FA, streamlining dual VPN connections for development teams."
    ],
    highlights: [
      "Cut manual work by **94%** through automation",
      "Automated cleanup to boost performance by **35%**",
      "Cut software rollout time from **1.5 hrs to 40 mins**",
    ],
    techUsed: ["Python", "SQL", "React", "JavaScript", "K8s", "Linux"],
  },
  {
    company: "NOKIA",
    link: "https://www.nokia.com/",
    logo: "/images/logos/nokia.jpg",
    position: "SDE Intern",
    duration: "Aug 2023 - May 2024",
    description: [
      "Enhanced network management tooling using Spring Boot, JavaScript, and MySQL, **serving 15+ enterprise clients** including Vodafone and Singtel.",
      "Optimized SQL queries and refactored data-fetch logic, **cutting page load times by 15%** and improving performance.",
      "Engineered backend services using Spring Boot for Node User Profile and Optics Reporting modules, **managing data for 1,000+ network devices**.",
      "Modernized the front-end using Bootstrap, CSS, Polymer.js and Thymeleaf, aligning the UI with new design standards.",
    ],
    highlights: [
      "Built tools for **15+** enterprise clients",
      "Cut page load times by **15%** via SQL tuning",
      "Built backend managing **1,000+ network devices**",
    ],
    techUsed: [
      "Spring Boot",
      "Java",
      "MySQL",
      "Thymeleaf",
      "Polymer.js",
      "jQuery",
      "JavaScript",
      "Bootstrap",
    ],
  },
  // {
  //   company: "MLSA KIIT",
  //   link: "https://github.com/MLSAKIIT/MSC-Codeportal",
  //   logo: "https://github.com/MLSAKIIT.png",
  //   position: "Project Wing Member",
  //   duration: "Oct 2021 - Dec 2022",
  //   description: [
  //     "Qode is an online code editor with 450 DSA tracker with multiple language support and progress tracking.",
  //     "Designed the UI and built a complete web app with online compiler and user registration.",
  //     "Learned about Javascript, ReactJS, Bootstrap, JSON and implemented it.",
  //   ],
  //   techUsed: ["React", "JavaScript", "Bootstrap"],
  // },
];
