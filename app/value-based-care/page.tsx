import { Flow, FlowToggle } from "@/components/qualitylens/flow";
import { Ecosystem, Journey, RateExplorer, StarScale } from "@/components/qualitylens/vbc";
import { STARS_FLOW, USUAL_FLOW, VALUE_FLOW } from "@/lib/flow-motion";
import { VideoPlayer } from "@/components/qualitylens/video-player";
import { cn } from "@/lib/utils";
import { GLOSSARY, TRANSCRIPT } from "@/lib/vbc";
import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  CalendarCheck,
  ChevronDown,
  ClipboardList,
  Droplet,
  HeartPulse,
  Hospital,
  Pill,
  Ribbon,
  Scissors,
  ShieldCheck,
  Star,
  Stethoscope,
  TestTube,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Understanding value-based care · QualityLens",
  description: "An interactive guide to value-based care: who takes part, one patient's journey, HEDIS and Medicare Star Ratings.",
};

const PARTS: [string, string][] = [
  ["what", "What is value-based care?"],
  ["who", "Who takes part?"],
  ["journey", "Follow a patient's journey"],
  ["hedis", "How HEDIS works"],
  ["stars", "How Medicare Star Ratings work"],
];

const MEASURES: [LucideIcon, string, string][] = [
  [HeartPulse, "Controlling high blood pressure (CBP)", "Is blood pressure under control?"],
  [Droplet, "Diabetes care", "Was blood sugar tested, and is it under control?"],
  [Ribbon, "Breast cancer screening (BCS)", "Did eligible women get screened?"],
  [ClipboardList, "Colorectal cancer screening (COL)", "Did eligible members get screened?"],
  [CalendarCheck, "Adult preventive care", "Did members get recommended checkups and services?"],
];

const COVERAGE: [LucideIcon, string, string, string, boolean][] = [
  [Hospital, "Original Medicare", "Parts A and B", "Hospital and medical insurance, run by the federal government.", false],
  [ShieldCheck, "Medicare Advantage", "Part C", "Medicare benefits from a private plan that contracts with CMS.", true],
  [Pill, "Drug coverage", "Part D", "Prescription coverage, on its own or inside a Medicare Advantage plan.", true],
];

const RATED_ON: [string, string][] = [
  ["Outcomes", "Do members get healthier?"],
  ["Intermediate outcomes", "Are key signs, such as blood sugar, improving?"],
  ["Patient experience", "How do members feel about their care?"],
  ["Access and process", "Do members get the right care on time?"],
  ["Prescription drugs", "Are medications safe and well managed?"],
];

const HEDIS_TO_STARS: [LucideIcon, string, string][] = [
  [ClipboardList, "NCQA sets the measures", "HEDIS defines what good care looks like."],
  [BarChart3, "Plans measure", "Each plan collects data and works out its results."],
  [Star, "CMS rates plans", "Some HEDIS results count toward the Star Ratings."],
  [TrendingUp, "Results matter", "Ratings help people compare plans, and can bring bonus payments."],
];

const RESOURCES: [string, string, string][] = [
  ["Medicare.gov: Get started with Medicare", "What Medicare is and the ways to get it", "https://www.medicare.gov/basics/get-started-with-medicare"],
  ["CMS: 2026 Star Ratings fact sheet", "How the current ratings are set (PDF)", "https://www.cms.gov/files/document/2026-star-ratings-fact-sheet.pdf"],
  ["NCQA: HEDIS", "The quality measures and how they are used", "https://www.ncqa.org/hedis/"],
  ["Health IT Playbook", "How technology supports value-based care", "https://playbook.healthit.gov/playbook/full/"],
];

/* Colors keep one meaning down the page: orange is services, teal is health, gold is money, blue is quality goals. */
const CENTER = { transformBox: "fill-box", transformOrigin: "center" } as const;
const LABEL = "fill-slate-900 text-[15px] font-medium dark:fill-white";
const TRACK = "fill-none stroke-slate-900/45 dark:stroke-white/50";

function Node({ icon: Icon, x, y, r = 27, className, part }: { icon: LucideIcon; x: number; y: number; r?: number; className: string; part?: string }) {
  const size = r * 0.95;
  return (
    <g data-flow={part} style={CENTER} className={className}>
      <circle cx={x} cy={y} r={r} fill="currentColor" />
      <Icon x={x - size / 2} y={y - size / 2} width={size} height={size} className="stroke-(--on)" aria-hidden />
    </g>
  );
}

function Coin({ x, y, r = 15, part }: { x: number; y: number; r?: number; part?: string }) {
  return (
    <g data-flow={part} style={CENTER}>
      <circle cx={x} cy={y} r={r} className="fill-amber-400 stroke-amber-700" strokeWidth="1.5" />
      <text x={x} y={y + r * 0.37} textAnchor="middle" fontSize={r * 1.1} className="fill-amber-950 font-semibold">
        $
      </text>
    </g>
  );
}

const ORANGE = "text-orange-700 [--on:white]";
const TEAL = "text-teal-800 [--on:white] dark:text-teal-300 dark:[--on:var(--color-teal-950)]";
const GREEN = "text-emerald-700 [--on:white] dark:text-emerald-300 dark:[--on:var(--color-emerald-950)]";

function UsualPicture() {
  return (
    <svg viewBox="0 0 300 176" className="mx-auto w-full max-w-96" role="img" aria-label="A visit, a test and a surgery each add another payment.">
      <rect x="8" y="116" width="284" height="52" rx="26" className="fill-white/70 dark:fill-black/30" />
      {(
        [
          [50, Stethoscope, "Visit"],
          [150, TestTube, "Test"],
          [250, Scissors, "Surgery"],
        ] as const
      ).map(([x, Icon, label], i) => (
        <g key={label}>
          <Node icon={Icon} x={x} y={30} className={ORANGE} />
          <text x={x} y="77" textAnchor="middle" className={LABEL}>
            {label}
          </text>
          <path d={`M${x} 88V112`} className={TRACK} strokeWidth="2" strokeDasharray="4 4" />
          {i > 0 && (
            <text x={x - 50} y="148" textAnchor="middle" className="fill-slate-900 text-[18px] font-medium dark:fill-white">
              +
            </text>
          )}
          <Coin x={x} y={142} part={`coin-${i + 1}`} />
        </g>
      ))}
    </svg>
  );
}

function ValuePicture() {
  return (
    <svg
      viewBox="0 0 300 176"
      className="mx-auto w-full max-w-96"
      role="img"
      aria-label="Good care leads to a healthy patient, which earns a reward that goes back to the care team."
    >
      <path d="M72 46H111M189 46H228" className={TRACK} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M258 116Q150 194 42 116M42 127V116L53 117" className={TRACK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle data-flow="care" cx="72" cy="46" r="6" className="fill-teal-800 opacity-0 dark:fill-teal-200" />
      <circle data-flow="result" cx="189" cy="46" r="6" className="fill-emerald-700 opacity-0 dark:fill-emerald-200" />
      <Node icon={Stethoscope} x={42} y={46} className={TEAL} />
      <Node icon={HeartPulse} x={150} y={46} r={36} className="text-teal-50 [--on:var(--color-teal-800)] dark:text-teal-950 dark:[--on:var(--color-teal-200)]" />
      <Node icon={HeartPulse} x={150} y={46} r={36} className={GREEN} part="heart" />
      <circle cx="258" cy="46" r="27" className="fill-white/70 dark:fill-black/30" />
      <Coin x={258} y={46} r={27} part="reward" />
      {(
        [
          [42, "Good care"],
          [150, "Healthy patient"],
          [258, "Reward"],
        ] as const
      ).map(([x, label]) => (
        <text key={label} x={x} y="103" textAnchor="middle" className={LABEL}>
          {label}
        </text>
      ))}
      <g data-flow="back-x" className="opacity-0">
        <g data-flow="back-y">
          <Coin x={258} y={116} r={12} />
        </g>
      </g>
    </svg>
  );
}

function Model({ title, name, points, className, children }: { title: string; name: string; points: string[]; className: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-3xl p-5 pt-7 sm:p-8", className)}>
      <h3 className="text-2xl font-semibold">{title}</h3>
      <p className="mt-1 text-lg">{name}</p>
      <div className="my-7">{children}</div>
      <ul className="list-disc space-y-1.5 pl-5 text-lg">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </div>
  );
}

function Part({ index, lede, children }: { index: number; lede: ReactNode; children: ReactNode }) {
  const [id, title] = PARTS[index];
  const [before, after] = title.split("value-based");
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28">
      <h2 id={`${id}-h`} className="text-3xl font-semibold tracking-tight text-balance md:text-5xl">
        {before}
        {after !== undefined && <span className="whitespace-nowrap">value-based</span>}
        {after}
      </h2>
      <p className="mt-4 max-w-3xl text-lg text-pretty text-slate-700 md:text-xl dark:text-slate-300">{lede}</p>
      {children}
    </section>
  );
}

const H3 = "text-2xl font-semibold tracking-tight text-balance";

export default function ValueBasedCarePage() {
  return (
    <>
      <header className="bg-teal-800 text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 md:py-20 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">Understanding value-based care</h1>
            <p className="mt-5 max-w-xl text-xl text-pretty text-teal-50">
              Doctors, hospitals and health plans are rewarded for keeping people healthy, not just for providing more services.
            </p>
            <FlowToggle className="mt-7" />
          </div>
          <nav aria-label="On this page">
            <ol className="divide-y divide-teal-600 border-y border-teal-600">
              {PARTS.map(([id, title], i) => (
                <li key={id}>
                  <a href={`#${id}`} className="group flex min-h-13 items-center gap-4 text-lg font-medium underline-offset-4 hover:underline focus-visible:outline-white">
                    <span className="w-4 tabular-nums">{i + 1}</span>
                    {title}
                    <ArrowDown className="ml-auto size-4 shrink-0" aria-hidden />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl space-y-24 px-4 py-16 md:space-y-36 md:py-24">
        <section aria-labelledby="video-h" className="mx-auto max-w-5xl">
          <h2 id="video-h" className="mb-6 text-3xl font-semibold tracking-tight text-balance md:text-5xl">
            Watch how it all connects
          </h2>
          <VideoPlayer src="/vbc/understanding-value-based-care.mp4" poster="/vbc/poster.webp" captions="/vbc/understanding-value-based-care.vtt" title="Video: Understanding Value-Based Care" seconds={150} />
          <details className="group mt-3">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium [&::-webkit-details-marker]:hidden">
              Read the transcript
              <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
            </summary>
            <div className="max-w-prose space-y-3 pt-2 text-lg">
              {TRANSCRIPT.map(({ title, text }) => (
                <div key={title}>
                  <h3 className="font-semibold">{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </details>
        </section>

        <Part index={0} lede="It is a way of paying for healthcare based on quality and results, instead of the number of services provided.">
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Model
              title="Traditional healthcare"
              name="Fee-for-service"
              points={["Each visit is paid for", "More procedures can mean more revenue", "Often treats problems that already exist"]}
              className="bg-orange-200 dark:bg-orange-900"
            >
              <Flow tracks={USUAL_FLOW} duration={5000}>
                <UsualPicture />
              </Flow>
            </Model>
            <Model
              title="Value-based healthcare"
              name="Value-based care"
              points={["Rewards are tied to quality and results", "Health risks are found early", "Screenings and follow-ups come first"]}
              className="bg-teal-200 dark:bg-teal-900"
            >
              <Flow tracks={VALUE_FLOW} duration={6000}>
                <ValuePicture />
              </Flow>
            </Model>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-[1fr_1.4fr] md:gap-12">
            <div>
              <h3 className={H3}>Take John, who has diabetes</h3>
              <p className="mt-2 text-lg text-pretty text-slate-700 dark:text-slate-300">The goal is to help him stay well, not only to treat him when he is sick.</p>
            </div>
            <dl className="space-y-5 text-lg">
              <div>
                <dt className="font-semibold">With fee-for-service</dt>
                <dd className="mt-1 text-pretty">His doctor is paid for his visits, tests and other services.</dd>
              </div>
              <div>
                <dt className="font-semibold">With value-based care</dt>
                <dd className="mt-1 text-pretty">His care team is also judged on whether he gets his diabetes screenings and his condition is well managed.</dd>
              </div>
            </dl>
          </div>
        </Part>

        <Part index={1} lede="Payers, providers and members work together. In Medicare Advantage, the money starts with CMS, a government agency. Pick one to see its role.">
          <Ecosystem />
          <p className="mt-4 text-slate-700 dark:text-slate-300">A simplified view. Real payments can take other routes, such as through medical groups.</p>
        </Part>

        <Part index={2} lede="John is 67, has diabetes and high blood pressure, and is joining a Medicare Advantage plan. Go step by step, and switch sides to see what each one does.">
          <Journey />
          <p className="mt-4 text-slate-700 dark:text-slate-300">John is fictional, and his journey is an illustration.</p>
        </Part>

        <Part
          index={3}
          lede="HEDIS is a report card for healthcare quality. Its measures show whether people get the care they should. The name stands for Healthcare Effectiveness Data and Information Set, and NCQA maintains it."
        >
          <h3 className={cn(H3, "mt-10 mb-5")}>How a rate is worked out</h3>
          <RateExplorer />
          <p className="mt-4 text-slate-700 dark:text-slate-300">Illustrative figures, not a real HEDIS result.</p>

          <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
            <div>
              <h3 className={H3}>What is a care gap?</h3>
              <p className="mt-3 text-lg text-pretty">A recommended service that a member has not had, or that nobody can find on record.</p>
              <p className="mt-6 rounded-2xl bg-amber-200 p-5 text-lg text-pretty text-amber-950 dark:bg-[#4a3a05] dark:text-amber-50">
                <strong className="font-semibold">An open gap doesn&apos;t prove care was missed.</strong> The test may be done, but the record hasn&apos;t reached the payer. That is
                why chart review matters.
              </p>
            </div>
            <div>
              <h3 className={H3}>What HEDIS measures</h3>
              <ul className="mt-3 divide-y divide-slate-300 dark:divide-slate-700">
                {MEASURES.map(([Icon, name, question]) => (
                  <li key={name} className="flex gap-4 py-3.5">
                    <Icon className="mt-1 size-6 shrink-0 text-sky-700 dark:text-sky-300" aria-hidden />
                    <div>
                      <p className="text-lg font-medium">{name}</p>
                      <p className="text-slate-700 dark:text-slate-300">{question}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-slate-700 dark:text-slate-300">Five examples from more than 90 measures. Exact rules change with each measurement year.</p>
            </div>
          </div>
        </Part>

        <Part index={4} lede="CMS gives Medicare health and drug plans 1 to 5 stars each year. It is a report card for the plan. Pick a star to see what it means.">
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14">
            <StarScale />
            <dl className="space-y-5 text-lg">
              {(
                [
                  ["For members", "Compare plans before choosing one."],
                  ["For payers", "Higher-rated plans may earn bonus payments."],
                  ["For providers", "The care they give can affect a plan's rating."],
                ] as const
              ).map(([who, why]) => (
                <div key={who}>
                  <dt className="font-semibold">{who}</dt>
                  <dd className="mt-0.5 text-pretty">{why}</dd>
                </div>
              ))}
            </dl>
          </div>

          <h3 className={cn(H3, "mt-16")}>Which Medicare coverage gets stars?</h3>
          <p className="mt-2 max-w-3xl text-lg text-pretty text-slate-700 dark:text-slate-300">
            Medicare is federal health insurance, mainly for people 65 and older and some younger people with disabilities.
          </p>
          <ul className="mt-6 grid overflow-hidden rounded-3xl bg-white md:grid-cols-3 dark:bg-slate-900">
            {COVERAGE.map(([Icon, name, part, text, rated]) => (
              <li key={name} className="flex flex-col border-slate-200 p-6 not-first:border-t md:not-first:border-t-0 md:not-first:border-l dark:border-slate-700">
                <Icon className="size-8 text-teal-700 dark:text-teal-300" aria-hidden />
                <h4 className="mt-4 text-xl font-semibold">{name}</h4>
                <p className="font-medium text-slate-700 dark:text-slate-300">{part}</p>
                <p className="mt-2 mb-5 text-pretty">{text}</p>
                <p className={cn("mt-auto flex items-center gap-2 font-semibold", !rated && "text-slate-700 dark:text-slate-300")}>
                  <Star className={cn("size-5", rated && "fill-amber-400 stroke-amber-700")} aria-hidden />
                  {rated ? "Gets Star Ratings" : "No plan Star Rating"}
                </p>
              </li>
            ))}
          </ul>

          <h3 className={cn(H3, "mt-16")}>What CMS looks at</h3>
          <dl className="mt-4 divide-y divide-slate-300 text-lg dark:divide-slate-700">
            {RATED_ON.map(([area, question]) => (
              <div key={area} className="grid gap-x-8 py-3.5 sm:grid-cols-[16rem_1fr]">
                <dt className="font-semibold">{area}</dt>
                <dd>{question}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-16 rounded-3xl bg-teal-800 p-6 text-white sm:p-10">
            <h3 className={H3}>How HEDIS and Star Ratings connect</h3>
            <Flow tracks={STARS_FLOW} duration={8000}>
              <ol className="mt-8 grid lg:grid-cols-4">
                {HEDIS_TO_STARS.map(([Icon, title, text], i) => (
                  <li key={title} className="relative flex gap-5 pb-8 last:pb-0 lg:block lg:pr-6 lg:pb-0">
                    {i < HEDIS_TO_STARS.length - 1 && (
                      <span
                        className="absolute top-16 bottom-0 left-8 w-1 -translate-x-1/2 bg-teal-600 lg:top-8 lg:right-0 lg:bottom-auto lg:left-16 lg:h-1 lg:w-auto lg:translate-x-0 lg:-translate-y-1/2"
                        aria-hidden
                      >
                        <span data-flow={`line-${i + 1}`} className="block size-full origin-top-left bg-amber-400" />
                      </span>
                    )}
                    <span className="relative grid size-16 shrink-0 place-items-center rounded-full bg-teal-100 text-teal-950">
                      <span data-flow={`step-${i + 1}`} className="absolute inset-0 rounded-full bg-amber-400" />
                      <Icon className="relative size-8" aria-hidden />
                    </span>
                    <div>
                      <h4 className="text-xl font-semibold lg:mt-5">{title}</h4>
                      <p className="mt-1 text-pretty text-teal-50">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Flow>
            <p className="mt-8 border-t border-teal-600 pt-5 text-lg text-pretty">
              They are not the same thing. Not every HEDIS measure counts toward the stars, and the stars also cover areas such as member experience and prescription drugs.
            </p>
          </div>
        </Part>

        <section aria-labelledby="takeaway-h">
          <h2 id="takeaway-h" className="max-w-4xl text-3xl font-semibold tracking-tight text-balance md:text-5xl">
            The right care, for the right person, at the right time
          </h2>
          <p className="mt-4 max-w-3xl text-lg text-pretty text-slate-700 md:text-xl dark:text-slate-300">
            Value-based care sets that goal. Payers, providers and members work toward it, and HEDIS and Star Ratings show how well it is going.
          </p>

          <details className="group mt-10 border-y border-slate-300 dark:border-slate-700">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between text-xl font-semibold [&::-webkit-details-marker]:hidden">
              Glossary: {GLOSSARY.length} terms in plain words
              <ChevronDown className="size-5 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
            </summary>
            <dl className="grid gap-x-12 gap-y-5 pt-2 pb-8 md:grid-cols-2">
              {GLOSSARY.map(([term, meaning]) => (
                <div key={term}>
                  <dt className="font-semibold">{term}</dt>
                  <dd className="text-pretty text-slate-700 dark:text-slate-300">{meaning}</dd>
                </div>
              ))}
            </dl>
          </details>

          <h3 className={cn(H3, "mt-12")}>Official resources</h3>
          <ul className="mt-4 grid gap-x-12 gap-y-5 md:grid-cols-2">
            {RESOURCES.map(([name, text, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-lg font-medium text-teal-800 underline underline-offset-4 dark:text-teal-300">
                  {name}
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <p className="text-slate-700 dark:text-slate-300">{text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-slate-700 dark:text-slate-300">Simplified for demonstration.</p>
        </section>
      </div>
    </>
  );
}
