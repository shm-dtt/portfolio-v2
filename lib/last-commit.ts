import { Data } from "@/lib/site-config";

export type LastCommit = {
  sha: string;
  url: string;
  date: string;
  branch?: string;
};

const GITHUB_API = "https://api.github.com";

/** "owner/repo" from Data.links.source (a github.com repo URL), if set. */
function repoSlug() {
  const match = Data.links.source?.match(/github\.com\/([^/]+\/[^/#?]+)/);
  return match?.[1].replace(/\.git$/, "");
}

async function github<T>(path: string, init: RequestInit & { next?: { revalidate: number } }) {
  const res = await fetch(`${GITHUB_API}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${path}`);
  return (await res.json()) as T;
}

type CommitJson = { sha: string; html_url: string; commit: { committer: { date: string } } };

/**
 * The commit this site was built from, for the footer's "last updated".
 * On Vercel that's the deployed commit (VERCEL_GIT_COMMIT_SHA / _REF). Anywhere
 * else (e.g. local dev) it falls back to the latest commit on the repo's default
 * branch. Returns null if the source link is unset or GitHub can't be reached.
 */
export async function getLastCommit(): Promise<LastCommit | null> {
  const repo = repoSlug();
  if (!repo) return null;
  try {
    const deployedSha = process.env.VERCEL_GIT_COMMIT_SHA;
    if (deployedSha) {
      // A given commit never changes, so cache it for good.
      const c = await github<CommitJson>(`/repos/${repo}/commits/${deployedSha}`, {
        cache: "force-cache",
      });
      return toLastCommit(c, process.env.VERCEL_GIT_COMMIT_REF);
    }
    const hourly = { next: { revalidate: 60 * 60 } };
    const { default_branch } = await github<{ default_branch: string }>(`/repos/${repo}`, hourly);
    const c = await github<CommitJson>(`/repos/${repo}/commits/${default_branch}`, hourly);
    return toLastCommit(c, default_branch);
  } catch {
    return null;
  }
}

function toLastCommit(c: CommitJson, branch?: string): LastCommit {
  return { sha: c.sha.slice(0, 7), url: c.html_url, date: c.commit.committer.date, branch };
}
