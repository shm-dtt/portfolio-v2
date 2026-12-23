/** Small superscript count shown next to a heading, e.g. "Projects (9)". */
export default function Count({ n }: { n: number }) {
  return (
    <sup className="ml-1.5 align-super font-sans text-[0.38em] font-normal tracking-normal text-neutral-500">
      ({n})
    </sup>
  );
}
