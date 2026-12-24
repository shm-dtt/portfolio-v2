/**
 * Small superscript count shown next to a heading, e.g. "Projects (9)" or
 * "Experience (3y4m)".
 */
export default function Count({ n }: { n: number | string }) {
  return (
    <sup className="ml-1.5 align-super font-sans text-[0.38em] font-normal tracking-normal text-neutral-500">
      ({n})
    </sup>
  );
}
