import Image from "next/image";
import Link from "next/link";
import RichText from "@/components/ui/rich-text";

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
      id={`role-${i}`}
      aria-label={`${position}, ${company}`}
      className={`relative grid grid-cols-1 gap-4 overflow-clip border border-neutral-300 p-4 sm:p-6 md:grid-cols-[14rem_1fr] md:gap-8 lg:grid-cols-[17rem_1fr] bg-white scroll-mt-20 ${isCurrentRole ? "border-t-2 border-t-blue-600" : ""}`}
    >
      {isCurrentRole && (
        <div
          aria-hidden
          className="hatch pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-50 [mask-image:linear-gradient(to_left,black,transparent)]"
        />
      )}
      <div className="relative flex items-center gap-3 md:sticky md:top-6 md:flex-col md:items-start md:self-start">
        <Link
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${company} (opens in a new tab)`}
          className="shrink-0 transition-opacity hover:opacity-80"
        >
          <Image
            src={logo}
            alt=""
            width={40}
            height={40}
            className="border border-neutral-200"
            unoptimized={logo.startsWith("/")}
          />
        </Link>
        <div className="flex min-w-0 flex-col">
          <span className="text-neutral-900">{position}</span>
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
                <RichText text={item} />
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
