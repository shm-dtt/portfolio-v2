import { Data } from "@/lib/siteConfig";
import Link from "next/link";
import { socials } from "@/lib/socials";
import { getLastCommit } from "@/lib/last-commit";

export default async function Footer() {
  const lastCommit = await getLastCommit();
  const copyright = `(${Data.version}) ${Data.year}© ${Data.firstName} ${Data.lastName}`;

  return (
    <footer
      id="contact"
      className="flex flex-col justify-center gap-4 border border-neutral-300 bg-white p-4 sm:p-6"
    >
      {socials.length > 0 && (
        <nav
          className="flex flex-wrap gap-x-4 gap-y-2 text-xs group-has-[[data-bento]]/page:hidden"
          aria-label="Social"
        >
          {socials.map(({ name, url, Icon }) => (
            <Link
              key={name}
              href={url}
              target="_blank"
              className="transition-colors text-neutral-600 hover:text-blue-600 flex flex-row items-center gap-1.5"
            >
              <Icon className="w-4 h-4 inline-block align-middle" /> {name}
            </Link>
          ))}
        </nav>
      )}

      <section className="text-neutral-500 text-xs">
        {lastCommit ? (
          // Click the copyright line to reveal when the site was last updated.
          <details>
            <summary className="w-fit cursor-pointer list-none transition-colors hover:text-neutral-900 [&::-webkit-details-marker]:hidden">
              {copyright}
            </summary>
            <p className="mt-1.5">
              Last updated{" "}
              <time dateTime={lastCommit.date} className="text-neutral-700">
                {formatDate(lastCommit.date)}
              </time>{" "}
              ·{" "}
              <Link
                href={lastCommit.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-neutral-700 underline-offset-2 transition-colors hover:text-blue-600 hover:underline"
              >
                {lastCommit.sha}
              </Link>
              {lastCommit.branch && <> on {lastCommit.branch}</>}
            </p>
          </details>
        ) : (
          <div>{copyright}</div>
        )}
      </section>
    </footer>
  );
}

/** e.g. "24 Dec 2026, 1:37 am IST" */
function formatDate(iso: string) {
  const formatted = new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
  return `${formatted} IST`;
}
