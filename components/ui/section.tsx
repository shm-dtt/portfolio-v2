import type { HTMLAttributes } from "react";

/** Standard page segment: consistent 16px side padding; vertical padding via className. */
export default function Section({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLElement>) {
  return (
    <section className={`px-4 ${className}`} {...rest}>
      {children}
    </section>
  );
}
