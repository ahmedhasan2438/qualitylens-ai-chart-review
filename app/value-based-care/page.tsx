import { StartTourButton } from "@/components/qualitylens/tour";
import { LinkButton } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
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

const WAYS_TO_EARN: [LucideIcon, string, string][] = [
  [HeartPulse, "Better results", "Extra pay when patients do well, such as fewer return trips to the hospital."],
  [Syringe, "Goals met", "A bonus for specific goals, such as flu shots or yearly eye exams."],
  [HandCoins, "Shared savings", "A share of the money saved when good care costs less than expected."],
];

const PAYER_STEPS: [LucideIcon, string, string][] = [
  [Target, "Set the goals", "Agree on quality goals and an expected cost for the year."],
  [Share2, "Share the data", "Tell doctors about hospital stays and care their patients are missing."],
  [ClipboardCheck, "Check the results", "Look for proof that the care happened, and what it cost."],
  [HandCoins, "Share the savings", "If quality held up and costs came in lower, split the difference."],
];

function Bubble({ icon: Icon, label, tone = "plain" }: { icon: LucideIcon; label: string; tone?: "plain" | "strong" | "money" }) {
  return (
    <span className="flex max-w-20 min-w-0 flex-1 flex-col items-center gap-2 text-center text-sm font-medium">
      <span
        className={cn(
          "grid size-11 place-items-center rounded-full sm:size-14",
          tone === "plain" && "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
          tone === "strong" && "bg-teal-800 text-white",
          tone === "money" && "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
        )}
      >
        <Icon className="size-6" aria-hidden />
      </span>
      {label}
    </span>
  );
}

function Arrow() {
  return <ArrowRight className="mt-3 size-4 shrink-0 sm:mt-4.5 sm:size-5 text-slate-500 dark:text-slate-400" aria-hidden />;
}

function Panel({ title, children, text }: { title: string; children: ReactNode; text: string }) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="my-8 flex flex-1 items-start justify-center gap-1 sm:gap-3">{children}</div>
      <p className="text-lg text-slate-700 dark:text-slate-300">{text}</p>
    </div>
  );
}

function Trend({ label, d, tip }: { label: string; d: string; tip: string }) {
  return (
    <figure className="w-full max-w-48">
      <svg viewBox="0 0 160 90" className="w-full" aria-hidden fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 4V84H156" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
        <path d={d} className="stroke-teal-700 dark:stroke-teal-400" />
        <path d={tip} className="stroke-teal-700 dark:stroke-teal-400" />
      </svg>
      <figcaption className="mt-2 text-center font-medium">{label}</figcaption>
    </figure>
  );
}

const H2 = "text-2xl font-semibold tracking-tight text-balance md:text-4xl";

export default function ValueBasedCarePage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-20 px-4 py-10 md:space-y-28 md:py-16">
      <div className="space-y-10">
        <header className="max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">What is value-based care?</h1>
          <p className="mt-4 text-xl text-pretty text-slate-600 dark:text-slate-300">
            It pays doctors for keeping people healthy, not for how many services they provide.
          </p>
        </header>
        <div className="grid gap-4 md:grid-cols-2">
          <Panel title="The usual way" text="More services, more pay. This is called fee-for-service.">
            <Bubble icon={Stethoscope} label="Visit" />
            <Bubble icon={TestTube} label="Test" />
            <Bubble icon={Scissors} label="Surgery" />
            <Arrow />
            <Bubble icon={CircleDollarSign} label="Paid" tone="money" />
          </Panel>
          <Panel title="Value-based care" text="Healthier patients, better pay.">
            <Bubble icon={Stethoscope} label="Good care" />
            <Arrow />
            <Bubble icon={HeartPulse} label="Healthy patient" tone="strong" />
            <Arrow />
            <Bubble icon={CircleDollarSign} label="Rewarded" tone="money" />
          </Panel>
        </div>
      </div>

      <section aria-labelledby="earn-h">
        <h2 id="earn-h" className={H2}>
          Three ways doctors earn more
        </h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {WAYS_TO_EARN.map(([Icon, title, text]) => (
            <li key={title}>
              <Icon className="size-7 text-teal-700 dark:text-teal-400" aria-hidden />
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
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
        <div className="mt-8 grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 md:grid-cols-[1fr_auto_1fr] dark:border-slate-800 dark:bg-slate-900">
          <div className="flex justify-center gap-6">
            <Trend label="Cost goes down" d="M14 14L50 26L84 50L112 56L144 74" tip="M134 75L144 74L139 65" />
            <Trend label="Quality stays up" d="M14 52L50 46L84 42L112 28L144 16" tip="M134 15L144 16L139 25" />
          </div>
          <ArrowRight className="mx-auto size-7 rotate-90 text-slate-500 md:rotate-0 dark:text-slate-400" aria-hidden />
          <div>
            <p className="mb-5 text-center font-medium">The savings are shared</p>
            <div className="flex items-start justify-center gap-1">
              <Bubble icon={UsersRound} label="Care team" tone="strong" />
              <ArrowRight className="mt-3 size-4 shrink-0 sm:mt-4.5 sm:size-5 rotate-180 text-slate-500 dark:text-slate-400" aria-hidden />
              <Bubble icon={CircleDollarSign} label="Savings" tone="money" />
              <Arrow />
              <Bubble icon={Landmark} label="Payer" tone="strong" />
            </div>
          </div>
        </div>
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
        <ol className="mt-5 grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {PAYER_STEPS.map(([Icon, title, text], i) => (
            <li key={title}>
              <Icon className="size-7" aria-hidden />
              <h4 className="mt-3 text-lg font-semibold">
                {i + 1}. {title}
              </h4>
              <p className="mt-1 text-pretty text-teal-50">{text}</p>
            </li>
          ))}
        </ol>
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
