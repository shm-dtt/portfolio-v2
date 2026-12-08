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

  return (
    <div className="flex flex-col gap-3 mt-8 first:mt-6 mb-4">
      <div className="flex items-center gap-3">
        <Image
          src={logo}
          alt={company}
          width={40}
          height={40}
          className=" shrink-0"
          unoptimized={logo.startsWith("/")}
        />
        <div className="flex flex-col min-w-0">
          <Link
            href={link}
            target="_blank"
            className="inline-flex w-fit items-center gap-0.5 group transition-colors hover:text-blue-600"
          >
            {position} • {company}
            <ArrowUpRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm text-neutral-500">{duration}</p>
            {isCurrentRole && (
              <span className="inline-flex items-center gap-1.5 border border-emerald-600/20 bg-emerald-100 px-2 py-0.5 text-xs font-medium leading-none text-emerald-700">
                <span aria-hidden className="h-1.5 w-1.5 bg-emerald-600" />
                Working
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {description.length > 0 && (
          <ul className="text-sm text-neutral-500 list-disc space-y-2 pl-5 marker:text-neutral-400">
            {description.map((item, index) => (
              <li key={`${i}-desc-${index}`} className="pl-1">{item}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2 mt-4 mb-4">
          {techUsed.map((tech, index) => (
            <span
              key={`${i}-${index}`}
              className="border border-neutral-300 bg-neutral-100 text-neutral-700 text-xs px-3 py-1"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Card;
