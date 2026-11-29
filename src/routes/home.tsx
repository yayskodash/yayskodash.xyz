import { cn } from "../lib/utils";
import { GithubActivity } from "../components/GithubActivity";

type ExperienceItem = {
  name: string;
  title: string;
  startDate: string;
  endDate: string;
  /** on-and-off contract work — renders the date dash as a dashed line */
  dashed?: boolean;
  description: string;
  href: string;
  logo: string;
  logoClass: string;
};

const WORK: ExperienceItem[] = [
  {
    name: "Insiders",
    title: "Backend Developer",
    startDate: "Mar 2025",
    endDate: "Oct 2025",
    dashed: true,
    description: "real-time game server, stock app, website builder",
    href: "https://www.insiders.software",
    logo: "/misc/insiders-logo.svg",
    logoClass: "w-full",
  },
  {
    name: "Assisterr",
    title: "Backend Developer",
    startDate: "Sep 2023",
    endDate: "Aug 2025",
    description: "",
    href: "https://assisterr.ai",
    logo: "/misc/assisterr-logo.png",
    logoClass: "w-full",
  },
  {
    name: "Ocean Verse",
    title: "Developer",
    startDate: "Sep 2022",
    endDate: "Jan 2023",
    description: "",
    href: "https://medium.com/@oceanversep2e",
    logo: "/misc/oceanverse-logo.png",
    logoClass: "w-full",
  },
];

const OTHER: ExperienceItem[] = [
  {
    name: "Euphoria",
    title: "Developer",
    startDate: "Oct 2026",
    endDate: "Now",
    description: "",
    href: "https://discord.gg/UYcjJ8YFz3",
    logo: "https://cdn.discordapp.com/icons/1276176657140551742/a_1d84034856465a7659370ef3ae31d636.gif?size=4096",
    logoClass: "w-full",
  },
  {
    name: "UIAS aka UHI",
    title: "Bachelor’s degree",
    startDate: "Sep 2023",
    endDate: "June 2027",
    dashed: true,
    description: "Ukrainian Institute of Arts and Sciences on program Computer Science",
    href: "https://ugi.edu.ua/",
    logo: "/misc/ugi-logo.jpg",
    logoClass: "w-full",
  },
];

function ArrowUpRight() {
  return (
    <svg
      viewBox="0 0 12 12"
      className="size-3 -ml-0.5 shrink-0 text-neutral-600 transition-colors group-hover/link:text-neutral-300"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 8.5 8.5 3.5M4 3.5h4.5V8" />
    </svg>
  );
}

function ExperienceRow({ item }: { item: ExperienceItem }) {
  return (
    <div className="flex flex-row gap-4 md:gap-6 group cursor-default hit-area-y-2.5">
      <p className="shrink-0 w-40 text-neutral-500 tabular-nums leading-5 group-hover:text-neutral-200 transition-colors duration-150 ease-out">
        {item.startDate}
        <span
          aria-hidden="true"
          className={cn(
            "inline-block w-3 mx-1.5 align-middle border-t border-current",
            item.dashed ? "border-dashed" : "border-solid",
          )}
        />
        {item.endDate}
      </p>
      <div className="flex flex-col gap-1 leading-5">
        <div className="flex flex-wrap gap-y-0.5 items-center">
          <span className="font-medium text-white mr-1">{item.title}</span>
          <span className="font-normal text-neutral-500 mr-1.5">at</span>
          <a
            href={item.href}
            target="_blank"
            rel="noreferrer noopener"
            className="group/link inline-flex items-center gap-1.5 font-medium text-neutral-100"
          >
            <span
              className={cn(
                "inline-flex mt-0.5 size-3.5 shrink-0 items-center justify-center overflow-clip rounded-sm bg-white data-incard:bg-[rgb(212_255_91)]",
                {
                  "bg-[rgb(212_255_91)]": item.name === "Incard",
                },
              )}
            >
              <img
                src={item.logo}
                alt={`${item.name} logo`}
                className={item.logoClass}
              />
            </span>
            <span className="underline decoration-neutral-600 underline-offset-2 transition-colors group-hover/link:decoration-neutral-300">
              {item.name}
            </span>
            <ArrowUpRight />
          </a>
        </div>
        <p className="text-neutral-500 text-xs">{item.description}</p>
      </div>
    </div>
  );
}

export function Home() {
  return (
    <div className="flex flex-col gap-5 text-sm text-neutral-400 mt-4">
      <GithubActivity />
      <div className="h-px w-full bg-neutral-900"></div>
      
      <div className="flex flex-col gap-5">
        {WORK.map((item) => (
          <ExperienceRow key={item.name} item={item} />
        ))}
      </div>

      <div className="flex flex-col gap-5">
        <div className="h-px w-full bg-neutral-900"></div>
        <div className="flex flex-col gap-5">
          {OTHER.map((item) => (
            <ExperienceRow key={item.name} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
