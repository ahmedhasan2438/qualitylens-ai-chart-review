import { CareYear } from "@/components/qualitylens/care-year";
import { EcosystemMap } from "@/components/qualitylens/ecosystem-map";
import { SettleUp } from "@/components/qualitylens/settle-up";
import { StartTourButton } from "@/components/qualitylens/tour";
import { LinkButton } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HEALTH_PLAN, PAYMENT_MODELS, TERMS, VBC_FACTS, WHO_GAINS } from "@/lib/vbc";
import { FAIR_DEAL } from "@/lib/vbc-map";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Value-based care explained · QualityLens",
  description: "How value-based care works, from contract to payout, told through one patient's year.",
};

const SAME_WEEK = [
  {
    name: "Fee for service",
    sub: "Each visit, test and procedure is paid for separately.",
    days: [
      ["Monday", "Maria's weight starts to climb. No one is watching for it."],
      ["Thursday", "She is short of breath and goes to the emergency room."],
      ["Friday", "She is admitted to the hospital for four days."],
    ],
    result: "Everyone who treated her is paid. No one was paid to prevent it.",
  },
  {
    name: "Value-based care",
    sub: "The care team is rewarded when patients stay well and costs stay under a target.",
    days: [
      ["Monday", "Her home scale sends the reading. A care manager calls her."],
      ["Tuesday", "Dr. Lee adjusts her medicine over a video visit."],
      ["Friday", "Her weight is back down. She is at home."],
    ],
    result: "The hospital stay never happens, and the team can share in what was saved.",
  },
];

const FIT = [
  ["An open gap", "The health plan has no record of Maria's eye exam this year."],
  ["A chart", "Dr. Lee's office finds the exam report and submits it."],
  ["AI review", "The AI quotes the lines that prove the exam was done, or says what is missing."],
  ["A clinician's decision", "A clinician accepts or rejects the chart. Only an accepted chart closes the gap."],
  ["The quality score", "The closed gap counts toward the goals that decide how savings are shared."],
];

const CONTENTS = [
  ["#everyone-h", "Who is involved"],
  ["#year-h", "The year"],
  ["#settle-h", "The math"],
  ["#fit-h", "QualityLens"],
  ["#models-h", "Ways to pay"],
  ["#plan-h", "The health plan"],
  ["#terms-h", "Terms"],
];

function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-8 max-w-2xl">
        <h2 id={id} className="scroll-mt-32 text-2xl font-semibold tracking-tight text-balance md:text-3xl">
          {title}
        </h2>
        {lead && <p className="mt-3 text-slate-600 dark:text-slate-300">{lead}</p>}
      </div>
      {children}
    </section>
  );
}

export default function ValueBasedCarePage() {
  return (
    <div className="vbc-page mx-auto w-full max-w-7xl space-y-20 px-4 py-10 md:space-y-28 md:py-14">
      <div className="space-y-10">
        <header className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-5xl">
            Value-based care pays for keeping people well
          </h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Much of health care is paid by the visit. Value-based care ties payment to how patients do and what their care costs. To see
            how it works, follow Maria. She is 68, has diabetes and heart failure, and is invented for this page.
          </p>
          <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-x-5">
            {CONTENTS.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-11 items-center font-medium text-teal-800 underline decoration-teal-700/40 underline-offset-4 hover:decoration-current dark:text-teal-300"
              >
                {label}
              </a>
            ))}
          </nav>
        </header>

        <section aria-labelledby="week-h">
          <h2 id="week-h" className="mb-4 text-xl font-semibold">
            The same week, paid two ways
          </h2>
          <div className="grid overflow-hidden rounded-2xl border border-slate-200 md:grid-cols-2 dark:border-slate-800">
            {SAME_WEEK.map((w, i) => (
              <div key={w.name} className={cn("flex flex-col p-5 sm:p-7", i ? "bg-teal-800 text-white" : "bg-white dark:bg-slate-900")}>
                <h3 className="text-lg font-semibold">{w.name}</h3>
                <p className={cn("mt-1", i ? "text-teal-50" : "text-slate-600 dark:text-slate-400")}>{w.sub}</p>
                <dl className="my-6 space-y-4">
                  {w.days.map(([day, text]) => (
                    <div key={day} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                      <dt className={i ? "text-teal-100" : "text-slate-600 dark:text-slate-400"}>{day}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
                <p className={cn("mt-auto border-t pt-4 font-medium", i ? "border-teal-600" : "border-slate-200 dark:border-slate-700")}>
                  {w.result}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            Simplified to show the difference. Good teams do this under either system. Value-based care gives them a way to pay for it.
          </p>
        </section>
      </div>

      <Section
        id="everyone-h"
        title="Everyone involved, and what moves between them"
        lead="No one can do this alone. Seven groups depend on each other, and four things pass between them: money, data, care and risk."
      >
        <EcosystemMap />
      </Section>

      <Section
        id="year-h"
        title="One contract year, step by step"
        lead="The care team looks after patients. The health plan sets the deal, shares the data and settles the money. Switch between them at any step."
      >
        <CareYear />
      </Section>

      <Section
        id="settle-h"
        title="Try the year-end math"
        lead="The group starts the year with a $10 million target. Move the slider to see who gets paid, and who pays."
      >
        <SettleUp />
        <p className="mt-5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
          Illustrative numbers. Differences under 2% of the target are treated as chance. Real contracts also cap gains and losses, and
          Medicare requires a minimum quality score before a group shares in any savings.
        </p>
      </Section>

      <Section
        id="fit-h"
        title="Where QualityLens fits"
        lead="Care only counts toward quality goals when there is proof it happened. Finding and checking that proof is the part this prototype handles."
      >
        <ol className="grid gap-x-6 gap-y-5 md:grid-cols-5">
          {FIT.map(([title, body], i) => {
            const ours = i > 0 && i < 4;
            return (
              <li
                key={title}
                className={cn(
                  "border-l-2 pl-4 md:border-t-2 md:border-l-0 md:pt-4 md:pl-0",
                  ours ? "border-teal-700 dark:border-teal-500" : "border-slate-300 dark:border-slate-700",
                )}
              >
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{body}</p>
                {ours && <p className="mt-2 text-sm font-medium text-teal-800 dark:text-teal-300">In QualityLens</p>}
              </li>
            );
          })}
        </ol>
        <div className="mt-8 flex flex-wrap gap-3">
          <StartTourButton>Close a gap in the demo</StartTourButton>
          <LinkButton href="/how-it-works" size="lg" variant="outline">
            See how the review works <ArrowRight className="size-4" aria-hidden />
          </LinkButton>
        </div>
      </Section>

      <Section
        id="models-h"
        title="Five ways to pay, from least to most risk"
        lead="Risk here means how much the care team stands to gain or lose on cost."
      >
        <ol className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {PAYMENT_MODELS.map((m, i) => (
            <li
              key={m.name}
              className="grid grid-cols-2 gap-x-6 gap-y-3 py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,2fr)_minmax(0,2fr)_7rem] md:items-center"
            >
              <div className="col-span-2 md:col-span-1">
                <h3 className="font-semibold">{m.name}</h3>
                <p className="text-slate-600 dark:text-slate-300">{m.how}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Why a plan picks it: {m.why}</p>
              </div>
              <p>
                <span className="block text-sm text-slate-600 dark:text-slate-400">If care costs less</span>
                {m.under}
              </p>
              <p>
                <span className="block text-sm text-slate-600 dark:text-slate-400">If care costs more</span>
                {m.over}
              </p>
              <div className="col-span-2 flex items-center gap-3 md:col-span-1 md:block">
                <span className="text-sm text-slate-600 dark:text-slate-400">Risk {i + 1} of 5</span>
                <span className="flex w-24 gap-1 md:mt-1.5" aria-hidden>
                  {PAYMENT_MODELS.map((x, j) => (
                    <span
                      key={x.name}
                      className={cn("h-2 flex-1 rounded-sm", j <= i ? "bg-teal-700 dark:bg-teal-500" : "bg-slate-200 dark:bg-slate-700")}
                    />
                  ))}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="gain-h" title="Who gains, and what can go wrong">
        <div className="grid gap-8 md:grid-cols-3">
          {WHO_GAINS.map((w) => (
            <div key={w.who}>
              <h3 className="text-lg font-semibold">{w.who}</h3>
              <p className="mt-2 text-slate-700 dark:text-slate-300">{w.gain}</p>
              <p className="mt-3 text-slate-600 dark:text-slate-400">
                <span className="font-medium text-amber-900 dark:text-amber-300">Watch for: </span>
                {w.risk}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="plan-h"
        title="Inside the health plan"
        lead="The plan comes out ahead only when real savings are larger than the care team's share plus the fees it paid. Here is who makes that work, and what they watch."
      >
        <h3 className="text-lg font-semibold">Four checks that keep the deal fair</h3>
        <dl className="mt-4 mb-12 grid gap-x-8 gap-y-6 border-y border-slate-200 py-6 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
          {FAIR_DEAL.map(([name, term, text]) => (
            <div key={term}>
              <dt className="font-medium">
                {name}
                <span className="block text-sm font-normal text-teal-800 dark:text-teal-300">{term}</span>
              </dt>
              <dd className="mt-1 text-slate-600 dark:text-slate-400">{text}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ["Teams involved", HEALTH_PLAN.teams],
              ["Numbers they watch", HEALTH_PLAN.measures],
            ] as const
          ).map(([title, rows]) => (
            <div key={title}>
              <h3 className="text-lg font-semibold">{title}</h3>
              <dl className="mt-3 space-y-3">
                {rows.map(([name, text]) => (
                  <div key={name}>
                    <dt className="font-medium">{name}</dt>
                    <dd className="text-slate-600 dark:text-slate-400">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <div>
            <h3 className="text-lg font-semibold">Risks they manage</h3>
            <ul className="mt-3 space-y-3 text-slate-700 dark:text-slate-300">
              {HEALTH_PLAN.risks.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <section aria-labelledby="real-h" className="rounded-2xl bg-teal-800 p-6 text-white sm:p-10">
        <h2 id="real-h" className="max-w-2xl text-2xl font-semibold tracking-tight text-balance md:text-3xl">
          In Medicare&apos;s Shared Savings Program, 8 in 10 groups earned a payout
        </h2>
        <dl className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            [String(VBC_FACTS.acos), "care groups measured in 2025"],
            [VBC_FACTS.paid, `paid to the ${VBC_FACTS.earnedPct}% that earned it`],
            [VBC_FACTS.medicareSaved, "saved by Medicare against its targets"],
          ].map(([n, label]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-teal-50">{label}</dt>
              <dd className="text-4xl font-semibold tracking-tight">{n}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-teal-50">
          See how CMS{" "}
          <a className="font-medium text-white underline underline-offset-4" href={VBC_FACTS.cmsDefinition} target="_blank" rel="noreferrer">
            defines value-based care
          </a>
          , read its{" "}
          <a className="font-medium text-white underline underline-offset-4" href={VBC_FACTS.source} target="_blank" rel="noreferrer">
            2025 results
          </a>
          , or read MedPAC&apos;s{" "}
          <a className="font-medium text-white underline underline-offset-4" href={VBC_FACTS.howAcosWork} target="_blank" rel="noreferrer">
            guide to how Medicare pays ACOs
          </a>
          .
        </p>
      </section>

      <Section id="terms-h" title="Terms you will hear">
        <dl className="grid gap-x-12 gap-y-5 md:grid-cols-2">
          {TERMS.map(([term, text]) => (
            <div key={term} className="grid gap-x-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
              <dt className="font-semibold">{term}</dt>
              <dd className="text-slate-600 dark:text-slate-300">{text}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
}
