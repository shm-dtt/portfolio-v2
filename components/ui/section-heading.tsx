import type { HTMLAttributes } from "react";

/** Shared h2 for home-page sections so size, weight and spacing stay in sync. */
export default function SectionHeading({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={`font-display text-3xl sm:text-4xl font-normal leading-tight tracking-tight text-neutral-900 text-balance ${className}`}
      {...rest}
    >
      {children}
    </h2>
  );
}
