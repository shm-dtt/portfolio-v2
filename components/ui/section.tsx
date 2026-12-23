import type { HTMLAttributes } from "react";

/**
 * Standard page segment. Spacing rule for the whole site, same at every size:
 * 12px between blocks and 12px from the page edge to the blocks (px-3 here,
 * gap-3 / py-3 on the pages), 16px inside blocks on phones and 24px from sm
 * (p-4 sm:p-6 on every tile).
 */
export default function Section({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLElement>) {
  return (
    <section className={`px-3 ${className}`} {...rest}>
      {children}
    </section>
  );
}
