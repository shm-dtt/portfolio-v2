# sohamdutta.in

My personal site: about, experience, projects and a blog.

**Live:** [www.sohamdutta.in](https://www.sohamdutta.in)

## Stack

- [Next.js 16](https://nextjs.org) (App Router, statically generated) + React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com) with `@tailwindcss/typography` for blog posts
- [Velite](https://velite.js.org) to turn MDX in `content/thoughts` into typed data, with `rehype-pretty-code` for syntax highlighting
- `next/og` for per-post Open Graph images (`/api/og?title=…`)
- Light/dark theme that follows the sun at the coordinates in `lib/site-config.ts` (dark while it's night there). Clicking the globe overrides it for a day via a cookie
- GitHub contribution graph from [github-contributions-api](https://github-contributions-api.jogruber.de), revalidated every 12 hours, plus the latest commit from the GitHub API
- `/api/favicon` serves project favicons from this domain, only for links listed in the site config
- Hosted on Vercel, with Vercel Analytics and Speed Insights

## Running locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000, rebuilds MDX on change
```

| Script          | What it does                                  |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Velite in watch mode + Next.js dev server     |
| `npm run build` | Clean Velite build, then a production build   |
| `npm start`     | Serve the production build                    |
| `npm run lint`  | ESLint (`eslint-config-next/core-web-vitals`) |
| `npm run pretty`| Prettier across the repo                      |

Optional: set `NEXT_PUBLIC_APP_URL` to override the site URL used for metadata, the sitemap and robots.txt. It defaults to `Data.links.portfolio` in `lib/site-config.ts`.

## Where things live

```
app/                    routes (home, /experience, /projects, /thoughts, /api/og, /api/favicon, sitemap, robots)
components/
  layout/               navbar, footer, page transition, scroll-to-top
  home/                 home page sections, theme-aware globe, local time, tagline
  sections/             experience card, project bento
  github/               contribution graph, heatmap, wave, explorer
  blog/                 MDX components, table of contents, share button
  ui/                   shared primitives (bento, section, count, buttons…)
  icons/                icon library
content/thoughts/*.mdx  blog posts
lib/site-config.ts      name, links, coordinates, experience and project data
lib/theme.ts            sun-based light/dark logic (with use-theme.ts)
public/images/          blog images, logos/ for company logos
assets/                 fonts and images used by the OG image route
```

### Editing content

- **Profile, experience, projects:** edit `lib/site-config.ts`. Set `pinned: true` on a project to keep it on the home page.
- **New blog post:** add `content/thoughts/<slug>.mdx` with this frontmatter:

  ```mdx
  ---
  title: My post
  description: One-line summary
  date: 2026-01-31
  published: true
  ---
  ```

  It appears at `/thoughts/<slug>` and is added to the sitemap automatically. Set `published: false` to hide it from listings.

### Redirects

Configured in `next.config.ts`: `/resume` goes to the resume link in the site config, `/blog/*` goes to `/thoughts/*` (posts were renamed), and `/contact` goes to the footer's contact links.
