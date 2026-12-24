import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface CardProps {
  company: string;
  link: string;
  logo: string;
  position: string;
  duration: string;
  description: string[];
  techUsed: string[];
  i: number;
}

const Card: React.FC<CardProps> = ({
  company,
  link,
  logo,
  position,
  duration,
  description,
  techUsed,
  i
}) => {
  const isCurrentRole = i === 0;

  // A bento tile per role. md+: two columns. Left (sticky while you scroll the
  // role): logo, title, company, dates. Right: bullets and tech, at a
  // comfortable line length. Phones: the same content stacked. The current
  // role gets the same fading hatch as the intro and featured project tiles,
  // plus a blue top edge (like the active nav tab) to mark it as ongoing.
  return (
    <section
      aria-label={`${position}, ${company}`}
      className={`relative grid grid-cols-1 gap-4 overflow-clip border border-neutral-300 p-4 sm:p-6 md:grid-cols-[14rem_1fr] md:gap-8 lg:grid-cols-[17rem_1fr] bg-white ${isCurrentRole ? "border-t-2 border-t-blue-600" : ""}`}
    >
      {isCurrentRole && (
        <div
          aria-hidden
          className="hatch pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-50 [mask-image:linear-gradient(to_left,black,transparent)]"
        />
      )}
      <div className="relative flex items-center gap-3 md:sticky md:top-6 md:flex-col md:items-start md:self-start">
        <Image
          src={logo}
          alt={company}
          width={40}
          height={40}
          className="shrink-0 border border-neutral-200"
          unoptimized={logo.startsWith("/")}
        />
        <div className="flex min-w-0 flex-col">
          <Link
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex w-fit items-center gap-0.5 text-neutral-900 transition-colors hover:text-blue-600"
          >
            {position}
            <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <span className="text-neutral-600">{company}</span>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm text-neutral-500 tabular-nums">{duration}</p>
          </div>
        </div>
      </div>

      <div className="relative flex min-w-0 flex-col gap-5">
        {description.length > 0 && (
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-600 marker:text-neutral-400 text-pretty">
            {description.map((item, index) => (
              <li key={`${i}-desc-${index}`} className="pl-1">
                {item}
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          {techUsed.map((tech, index) => (
            <span
              key={`${i}-${index}`}
              className="border border-neutral-300 bg-neutral-100 px-3 py-1 text-xs text-neutral-700"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Card;
