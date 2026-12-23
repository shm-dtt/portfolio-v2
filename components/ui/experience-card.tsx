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

  // md+: two columns. Left (sticky while you scroll the role): logo, title,
  // company, dates. Right: bullets and tech, at a comfortable line length.
  // Phones: the same content stacked.
  return (
    <section
      aria-label={`${position}, ${company}`}
      className="grid grid-cols-1 gap-4 border-t border-neutral-300 py-8 first:border-t-0 first:pt-2 md:grid-cols-[14rem_1fr] md:gap-8 lg:grid-cols-[17rem_1fr]"
    >
      <div className="flex items-center gap-3 md:sticky md:top-6 md:flex-col md:items-start md:self-start">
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
            {isCurrentRole && (
              <span className="inline-flex items-center gap-1.5 border border-emerald-600/20 bg-emerald-100 px-2 py-0.5 text-xs font-medium leading-none text-emerald-700">
                <span aria-hidden className="h-1.5 w-1.5 bg-emerald-600" />
                Working
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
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
