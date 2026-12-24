import { Data } from "@/lib/site-config";
import { Tile } from "@/components/ui/bento";
import Explorer from "@/components/github/explorer";
import { getContributions } from "@/lib/github-contributions";

export default async function GithubGraph({ className }: { className?: string }) {
  if (!Data.links.github) return null;
  const username = Data.links.github.split("/").filter(Boolean).pop() ?? "";
  const data = await getContributions(username);
  if (!data) return null;

  return (
    <Tile className={className} aria-labelledby="home-github">
      <Explorer days={data.days} total={data.total} />
    </Tile>
  );
}
