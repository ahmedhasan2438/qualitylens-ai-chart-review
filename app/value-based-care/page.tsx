import { Flow, FlowToggle } from "@/components/qualitylens/flow";
import { StartTourButton } from "@/components/qualitylens/tour";
import { LinkButton } from "@/components/ui/button";
import { PAYER_FLOW, SAVINGS_FLOW, USUAL_FLOW, VALUE_FLOW } from "@/lib/flow-motion";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ClipboardCheck,
  HandCoins,
  HeartPulse,
  Landmark,
  Scissors,
  Share2,
  Stethoscope,
  Syringe,
  Target,
  TestTube,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "What is value-based care? · QualityLens",
  description: "Value-based care in two minutes: what it is, how doctors are paid, and what it means for payers.",
};

const WAYS_TO_EARN: [LucideIcon, string, string, string][] = [
  [HeartPulse, "Better results", "Extra pay when patients do well, such as fewer return trips to the hospital.", "bg-emerald-700 text-white"],
  [Syringe, "Goals met", "A bonus for specific goals, such as flu shots or yearly eye exams.", "bg-sky-700 text-white"],
  [HandCoins, "Shared savings", "A share of the money saved when good care costs less than expected.", "bg-amber-400 text-amber-950"],
];

const PAYER_STEPS: [LucideIcon, string, string][] = [
  [Target, "Set the goals", "Agree on quality goals and an expected cost for the year."],
  [Share2, "Share the data", "Tell doctors about hospital stays and care their patients are missing."],
  [ClipboardCheck, "Check the results", "Look for proof that the care happened, and what it cost."],
  [HandCoins, "Share the savings", "If quality held up and costs came in lower, split the difference."],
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

function Panel({ title, children, text, className }: { title: string; children: ReactNode; text: ReactNode; className: string }) {
  return (
    <div className={cn("flex flex-col rounded-3xl p-4 pt-6 sm:p-8", className)}>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="my-7">{children}</div>
      <p className="mt-auto text-lg text-slate-800 dark:text-slate-100">{text}</p>
    </div>
  );
}

const AXIS = "fill-none stroke-slate-900/50 dark:stroke-white/50";

function SavingsStep({ label, children, sign }: { label: string; children: ReactNode; sign?: string }) {
  return (
    <>
      {sign && (
        <span className="text-center text-4xl font-medium" aria-hidden>
          {sign}
        </span>
      )}
      <figure className="mx-auto w-full max-w-60">
        <svg viewBox="0 0 200 120" className="w-full" aria-hidden>
          {children}
        </svg>
        <figcaption className="mt-3 text-center text-lg font-medium">{label}</figcaption>
      </figure>
    </>
  );
}

const H2 = "text-2xl font-semibold tracking-tight text-balance md:text-4xl";

export default function ValueBasedCarePage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-20 px-4 py-10 md:space-y-28 md:py-16">
      <div className="space-y-10">
        <header>
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">What is value-based care?</h1>
          <p className="mt-4 max-w-2xl text-xl text-pretty text-slate-600 dark:text-slate-300">
            It pays doctors for keeping people healthy, not for how many services they provide.
          </p>
          <FlowToggle className="mt-5" />
        </header>
        <div className="grid gap-4 md:grid-cols-2">
          <Panel
            title="The usual way"
            text="More services, more pay. This is called fee-for-service."
            className="bg-orange-200 dark:bg-orange-900"
          >
            <Flow tracks={USUAL_FLOW} duration={5000}>
              <UsualPicture />
            </Flow>
          </Panel>
          <Panel title="Value-based care" text="Healthier patients, better pay." className="bg-teal-200 dark:bg-teal-900">
            <Flow tracks={VALUE_FLOW} duration={6000}>
              <ValuePicture />
            </Flow>
          </Panel>
        </div>
      </div>

      <section aria-labelledby="earn-h">
        <h2 id="earn-h" className={H2}>
          Three ways doctors earn more
        </h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {WAYS_TO_EARN.map(([Icon, title, text, color]) => (
            <li key={title}>
              <span className={cn("grid size-16 place-items-center rounded-full", color)}>
                <Icon className="size-8" aria-hidden />
              </span>
              <h3 className="mt-4 text-xl font-semibold">{title}</h3>
              <p className="mt-1 text-pretty text-slate-600 dark:text-slate-300">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="savings-h">
        <h2 id="savings-h" className={H2}>
          How shared savings work
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-pretty text-slate-600 dark:text-slate-300">
          Doctors and hospitals team up to look after the same patients. This team is often called an accountable care organization, or ACO.
        </p>
        <Flow
          tracks={SAVINGS_FLOW}
          duration={7000}
          className="mt-8 grid items-center gap-5 rounded-3xl bg-amber-200 px-5 py-8 sm:px-8 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:py-12 dark:bg-[#4a3a05]"
        >
          <SavingsStep label="Cost goes down">
            <g data-flow="gap" style={CENTER}>
              <path d="M14 30L70 38L120 62L186 88V30Z" className="fill-amber-400 dark:fill-amber-700" />
              <text x="152" y="54" textAnchor="middle" className="fill-slate-900 text-[15px] font-semibold dark:fill-white">
                Saved
              </text>
            </g>
            <path d="M14 30H186" className={AXIS} strokeWidth="2.5" strokeDasharray="5 5" />
            <text x="186" y="20" textAnchor="end" className={LABEL}>
              Expected cost
            </text>
            <path
              data-flow="cost"
              d="M14 30L70 38L120 62L186 88"
              pathLength={1}
              strokeDasharray="1"
              className="fill-none stroke-orange-700 dark:stroke-orange-300"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path d="M6 10V112H194" className={AXIS} strokeWidth="2" />
          </SavingsStep>
          <SavingsStep label="Quality stays up" sign="+">
            <path d="M6 10V112H194" className={AXIS} strokeWidth="2" />
            <path
              data-flow="quality"
              d="M14 88L64 80L112 58L164 34"
              pathLength={1}
              strokeDasharray="1"
              className="fill-none stroke-sky-700 dark:stroke-sky-300"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <Node icon={Check} x={170} y={32} r={18} className="text-sky-700 [--on:white] dark:text-sky-300 dark:[--on:var(--color-sky-950)]" part="check" />
          </SavingsStep>
          <SavingsStep label="Savings are shared" sign="=">
            <path d="M62 48H138" className={AXIS} strokeWidth="2" strokeDasharray="4 4" />
            <g data-flow="to-team" className="opacity-0">
              <Coin x={100} y={48} r={12} />
            </g>
            <g data-flow="to-payer" className="opacity-0">
              <Coin x={100} y={48} r={12} />
            </g>
            <Coin x={100} y={48} r={18} />
            <Node icon={UsersRound} x={34} y={48} r={28} className={TEAL} />
            <Node icon={Landmark} x={166} y={48} r={28} className={TEAL} />
            <Coin x={56} y={26} r={11} part="team-coin" />
            <Coin x={188} y={26} r={11} part="payer-coin" />
            <text x="36" y="99" textAnchor="middle" className={LABEL}>
              Care team
            </text>
            <text x="166" y="99" textAnchor="middle" className={LABEL}>
              Payer
            </text>
          </SavingsStep>
        </Flow>
      </section>

      <section aria-labelledby="payer-h" className="rounded-3xl bg-teal-800 p-6 text-white sm:p-10 md:p-12">
        <h2 id="payer-h" className={H2}>
          What it means for payers
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-pretty text-teal-50">
          A payer covers the cost of care. It can be a health plan, Medicare or an employer.
        </p>
        <dl className="mt-8 grid gap-6 border-y border-teal-600 py-6 md:grid-cols-2">
          <div>
            <dt className="text-teal-50">The usual way</dt>
            <dd className="mt-1 text-xl font-medium text-pretty">Pay for each service, whether or not it helped.</dd>
          </div>
          <div>
            <dt className="text-teal-50">Value-based care</dt>
            <dd className="mt-1 text-xl font-medium text-pretty">Pay more when members stay healthy.</dd>
          </div>
        </dl>
        <h3 className="mt-10 text-xl font-semibold">What the payer does</h3>
        <Flow tracks={PAYER_FLOW} duration={8000}>
          <ol className="mt-6 grid lg:grid-cols-4">
            {PAYER_STEPS.map(([Icon, title, text], i) => (
              <li key={title} className="relative flex gap-5 pb-8 last:pb-0 lg:block lg:pr-6 lg:pb-0">
                {i < PAYER_STEPS.length - 1 && (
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
                  <h4 className="text-xl font-semibold lg:mt-5">
                    {i + 1}. {title}
                  </h4>
                  <p className="mt-1 text-pretty text-teal-50">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Flow>
        <p className="mt-10 flex items-start gap-3 text-lg font-medium text-pretty">
          <BadgeCheck className="mt-0.5 size-6 shrink-0" aria-hidden />
          The aim: healthier members, lower costs and better quality scores.
        </p>
      </section>

      <section aria-labelledby="fit-h">
        <h2 id="fit-h" className={H2}>
          Where QualityLens fits
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-pretty text-slate-600 dark:text-slate-300">
          It helps with step 3, checking the results. AI looks for proof of care in a patient&apos;s chart, and a clinician makes the final
          decision.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <StartTourButton>Try the demo</StartTourButton>
          <LinkButton href="/how-it-works" size="lg" variant="outline">
            See how it works <ArrowRight className="size-4" aria-hidden />
          </LinkButton>
        </div>
        <p className="mt-12 text-sm text-slate-600 dark:text-slate-400">
          Simplified for learning. Learn more from{" "}
          <a className="underline underline-offset-4" href="https://aledade.com/what-is-value-based-care" target="_blank" rel="noreferrer">
            Aledade&apos;s two-minute video
          </a>{" "}
          or{" "}
          <a
            className="underline underline-offset-4"
            href="https://www.cms.gov/priorities/innovation/key-concepts/value-based-care"
            target="_blank"
            rel="noreferrer"
          >
            Medicare&apos;s definition
          </a>
          .
        </p>
      </section>
    </div>
  );
}
