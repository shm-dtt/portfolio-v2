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
    <div className="flex flex-col gap-3 mt-8 mb-4">
      <div className="flex items-center gap-3">
        <Image
          src={logo}
          alt={company}
          width={40}
          height={40}
          className="rounded-md shrink-0"
          unoptimized={logo.startsWith("/")}
        />
        <div className="flex flex-col min-w-0">
          <Link
            href={link}
            target="_blank"
            className="inline-flex flex-wrap items-center group"
          >
            {isCurrentRole && (
              <span className="mr-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-400">
                Working
              </span>
            )}
            {position} • {company}
            <ArrowUpRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
          <p className="text-sm text-neutral-400">{duration}</p>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {description.length > 0 && (
          <ul className="text-sm text-neutral-400 list-disc space-y-2 pl-5 marker:text-neutral-600">
            {description.map((item, index) => (
              <li key={`${i}-desc-${index}`} className="pl-1">{item}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2 mt-4 mb-4">
          {techUsed.map((tech, index) => (
            <span
              key={`${i}-${index}`}
              className="bg-neutral-800 text-neutral-300 text-xs px-3 py-1 rounded-full"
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
