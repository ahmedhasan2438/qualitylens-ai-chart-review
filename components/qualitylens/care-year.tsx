"use client";

import { Button } from "@/components/ui/button";
import { CARE_YEAR, type StepId } from "@/lib/vbc";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  ClipboardCheck,
  Database,
  Eye,
  FileSignature,
  FlaskConical,
  Gauge,
  HandCoins,
  HeartPulse,
  Hospital,
  House,
  ListChecks,
  PhoneCall,
  Pill,
  ReceiptText,
  RotateCcw,
  Stethoscope,
  TriangleAlert,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { flushSync } from "react-dom";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";

const ICONS: Record<StepId, LucideIcon> = {
  contract: FileSignature,
  assign: UserCheck,
  data: Database,
  risk: Gauge,
  plan: ListChecks,
  care: HeartPulse,
  track: ClipboardCheck,
  settle: HandCoins,
};

const COUNT = CARE_YEAR.length;
const SIZE = 560;
const RADIUS = 226;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Clock position of step i, as percentages of the square, starting at the top. Rounded so server and client agree. */
const at = (i: number) => {
  const a = (i / COUNT) * 2 * Math.PI - Math.PI / 2;
  const pct = (v: number) => `${(((SIZE / 2 + RADIUS * v) / SIZE) * 100).toFixed(3)}%`;
  return { left: pct(Math.cos(a)), top: pct(Math.sin(a)) };
};

/** A keyboard press arrives as a click with detail 0. Those changes stay instant. */
const fromKeyboard = (e: MouseEvent) => e.detail === 0;

export function CareYear() {
  const panel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [side, setSide] = useState<"team" | "plan">("team");
  const [instant, setInstant] = useState(false);

  const step = CARE_YEAR[active];
  const last = active === COUNT - 1;
  const go = (i: number, e: MouseEvent) => {
    // Render first, so the scroll below measures the new step and not the old one.
    flushSync(() => {
      setInstant(fromKeyboard(e));
      setActive(i);
    });
    // On a phone the Next button sits below the text, so bring the new step's start back out from under the header.
    const top = panel.current?.getBoundingClientRect().top ?? 0;
    const header = document.querySelector("header")?.offsetHeight ?? 0;
    if (top < header) panel.current?.scrollIntoView({ block: "start" });
  };

  const controls = (
    <div className="flex gap-2">
      <Button variant="outline" className="vbc-press h-11" disabled={active === 0} onClick={(e) => go(active - 1, e)}>
        <ArrowLeft className="size-4" aria-hidden /> Back
      </Button>
      <Button className="vbc-press h-11" onClick={(e) => go(last ? 0 : active + 1, e)}>
        {last ? (
          <>
            <RotateCcw className="size-4" aria-hidden /> Start the next year
          </>
        ) : (
          <>
            Next: {CARE_YEAR[active + 1].label} <ArrowRight className="size-4" aria-hidden />
          </>
        )}
      </Button>
    </div>
  );

  return (
    <div className="vbc-year" data-instant={instant || undefined}>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Phones: the same eight steps as a grid, so every label stays readable. */}
        <ol className="grid grid-cols-4 gap-1.5 sm:hidden" aria-label="Steps of the year">
          {CARE_YEAR.map((s, i) => {
            const Icon = ICONS[s.id];
            const on = i === active;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={(e) => go(i, e)}
                  aria-current={on ? "step" : undefined}
                  className={cn(
                    "vbc-press flex h-16 w-full flex-col items-center justify-center gap-1 rounded-lg border text-[13px] font-medium",
                    on
                      ? "border-teal-700 bg-teal-700 text-white"
                      : i < active
                        ? "border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-200"
                        : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {s.label}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Tablet and up: the year as a loop, with the current step drawn in the middle. */}
        <div className="relative mx-auto hidden aspect-square w-full max-w-[560px] sm:block">
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full -rotate-90" aria-hidden>
            <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" strokeWidth={3} className="stroke-slate-200 dark:stroke-slate-700" />
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={3}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - active / COUNT)}
              className="vbc-arc stroke-teal-700 dark:stroke-teal-500"
            />
          </svg>
          <ol aria-label="Steps of the year">
            {CARE_YEAR.map((s, i) => {
              const Icon = ICONS[s.id];
              const on = i === active;
              return (
                <li key={s.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={at(i)}>
                  <button
                    type="button"
                    onClick={(e) => go(i, e)}
                    aria-current={on ? "step" : undefined}
                    className={cn(
                      "vbc-press flex size-20 flex-col items-center justify-center gap-1 rounded-full border-2 text-sm font-medium",
                      on
                        ? "border-teal-700 bg-teal-700 text-white"
                        : i < active
                          ? "border-teal-700 bg-white text-teal-800 dark:border-teal-500 dark:bg-slate-900 dark:text-teal-300"
                          : "vbc-idle border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                    {s.label}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="absolute inset-0 m-auto flex h-[46%] w-[52%] items-center justify-center">
            <div key={step.id} className="vbc-swap w-full">
              <StepPicture id={step.id} />
            </div>
          </div>
        </div>

        <div ref={panel} className="min-w-0 scroll-mt-28 lg:min-h-[34rem]">
          {/* Above the text, so Next stays put while the steps change length. */}
          <div className="flex items-center justify-between gap-4 sm:mb-5">
            <p className="text-slate-600 dark:text-slate-400" aria-live="polite">
              Step {active + 1} of {COUNT}
              <span className="sr-only">: {step.title}</span>
            </p>
            <div className="hidden sm:block">{controls}</div>
          </div>
          <div key={step.id} className="vbc-swap">
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-balance">{step.title}</h3>
            <p className="mt-3 text-slate-700 dark:text-slate-300">{step.summary}</p>
            <div className="mt-5 rounded-xl bg-slate-100 p-4 sm:hidden dark:bg-slate-800/60">
              <StepPicture id={step.id} />
            </div>
            <div className="mt-5 flex gap-3 rounded-xl bg-teal-50 p-4 dark:bg-teal-950/60">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-teal-700 font-semibold text-white" aria-hidden>
                M
              </span>
              <p className="text-teal-950 dark:text-teal-50">{step.maria}</p>
            </div>
          </div>

          <div className="mt-6" role="group" aria-label="Whose work to show">
            <div className="relative grid max-w-sm grid-cols-2 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
              <span
                aria-hidden
                className={cn(
                  "vbc-thumb absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-md bg-white shadow-sm dark:bg-slate-950",
                  side === "plan" && "translate-x-full",
                )}
              />
              {(["team", "plan"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={side === k}
                  onClick={(e) => {
                    setInstant(fromKeyboard(e));
                    setSide(k);
                  }}
                  className={cn(
                    "relative h-10 cursor-pointer rounded-md text-sm font-medium",
                    side === k ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400",
                  )}
                >
                  {k === "team" ? "Care team" : "Health plan"}
                </button>
              ))}
            </div>
            {/* Both lists share one cell, so switching sides never moves the buttons below. */}
            <div className="mt-4 grid">
              {(["team", "plan"] as const).map((k) => (
                <ul
                  key={k}
                  aria-hidden={side !== k}
                  className={cn("vbc-list col-start-1 row-start-1 space-y-2", side !== k && "invisible opacity-0")}
                >
                  {step[k].map((line) => (
                    <li key={line} className="flex gap-2.5 text-slate-700 dark:text-slate-300">
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-teal-700 dark:bg-teal-500" aria-hidden />
                      {line}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>

          <div className="mt-6 sm:hidden">{controls}</div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ one small picture per step */

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-baseline justify-between gap-3 py-2">
    <dt className="text-slate-600 dark:text-slate-400">{label}</dt>
    <dd className="text-right font-medium">{children}</dd>
  </div>
);

const Status = ({ icon: Icon, good, children }: { icon: LucideIcon; good?: boolean; children: ReactNode }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 text-[13px] font-medium whitespace-nowrap",
      good ? "text-emerald-800 dark:text-emerald-300" : "text-amber-900 dark:text-amber-300",
    )}
  >
    <Icon className="size-3.5" aria-hidden /> {children}
  </span>
);

const VISITS: [string, number][] = [
  ["Dr. Lee", 6],
  ["Heart clinic", 2],
  ["Urgent care", 1],
];

const SOURCES: [LucideIcon, string][] = [
  [ReceiptText, "Bills"],
  [Stethoscope, "Records"],
  [FlaskConical, "Labs"],
  [BellRing, "Alerts"],
  [Pill, "Pharmacy"],
  [House, "Home needs"],
];

const TIERS = [
  ["High risk", "w-[58%] bg-teal-700 text-white"],
  ["Rising risk", "w-[79%] bg-teal-200 text-teal-950 dark:bg-teal-900 dark:text-teal-50"],
  ["Healthy", "w-full bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100"],
];

const SCORECARD: [LucideIcon, string, boolean, string][] = [
  [ReceiptText, "Cost", true, "Under target"],
  [Hospital, "Hospital stays", true, "Down"],
  [Eye, "Eye exams", false, "Behind goal"],
  [UserCheck, "Patient ratings", true, "Up"],
];

function StepPicture({ id }: { id: StepId }) {
  switch (id) {
    case "contract":
      return (
        <dl className="divide-y divide-slate-200 text-sm dark:divide-slate-700">
          <Row label="Spending target">$10,000,000</Row>
          <Row label="Quality goals">Must be met</Row>
          <Row label="Savings">Split 50/50</Row>
        </dl>
      );
    case "assign":
      return (
        <div className="text-sm">
          <p className="mb-2 text-slate-600 dark:text-slate-400">Maria&apos;s primary care visits</p>
          {VISITS.map(([name, n], i) => (
            <div key={name} className="flex items-center gap-2 py-1">
              <span className={cn("w-22 shrink-0", i === 0 && "font-semibold")}>{name}</span>
              <span
                className={cn("h-3 rounded-sm", i === 0 ? "bg-teal-700 dark:bg-teal-500" : "bg-slate-300 dark:bg-slate-600")}
                style={{ width: `${n * 8}%` }}
              />
              <span className="tabular-nums">{n}</span>
            </div>
          ))}
          <p className="mt-2 font-medium text-teal-800 dark:text-teal-300">Assigned to Dr. Lee&apos;s group</p>
        </div>
      );
    case "data":
      return (
        <div className="text-center text-sm">
          <ul className="grid grid-cols-3 gap-x-2 gap-y-3">
            {SOURCES.map(([Icon, label]) => (
              <li key={label} className="flex flex-col items-center gap-1 whitespace-nowrap">
                <Icon className="size-5 text-teal-700 dark:text-teal-400" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-md bg-teal-700 px-3 py-1.5 font-medium text-white">One picture of Maria</p>
        </div>
      );
    case "risk":
      return (
        <ul className="space-y-1.5 text-sm">
          {TIERS.map(([label, cls], i) => (
            <li key={label} className="flex items-center gap-2">
              <span className={cn("rounded-md px-3 py-2 font-medium", cls)}>{label}</span>
              {i === 0 && <span className="font-medium whitespace-nowrap">Maria</span>}
            </li>
          ))}
        </ul>
      );
    case "plan":
      return (
        <ul className="divide-y divide-slate-200 text-sm dark:divide-slate-700">
          <li className="flex items-center justify-between gap-2 py-2">
            Yearly eye exam <Status icon={TriangleAlert}>Overdue</Status>
          </li>
          <li className="flex items-center justify-between gap-2 py-2">
            A1c blood test <Status icon={TriangleAlert}>Due again</Status>
          </li>
          <li className="flex items-center justify-between gap-2 py-2">
            Care manager{" "}
            <Status icon={UserCheck} good>
              Assigned
            </Status>
          </li>
        </ul>
      );
    case "care":
      return (
        <div className="text-sm">
          <p className="text-slate-600 dark:text-slate-400">Maria&apos;s weight this week</p>
          <svg
            viewBox="0 0 280 92"
            className="my-1 w-full"
            role="img"
            aria-label="Maria's weight holds steady, then climbs sharply over the last two days."
          >
            <path
              d="M6 70 L50 67 L94 71 L138 66 L182 69"
              fill="none"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-slate-400 dark:stroke-slate-500"
            />
            <path
              d="M182 69 L226 46 L268 18"
              fill="none"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-amber-600 dark:stroke-amber-400"
            />
            <circle cx={268} cy={18} r={6} className="fill-amber-600 dark:fill-amber-400" />
          </svg>
          <p className="flex items-center gap-2 font-medium text-teal-800 dark:text-teal-300">
            <PhoneCall className="size-4 shrink-0" aria-hidden /> Care manager calls that day
          </p>
        </div>
      );
    case "track":
      return (
        <ul className="divide-y divide-slate-200 text-sm dark:divide-slate-700">
          {SCORECARD.map(([Icon, label, good, text]) => (
            <li key={label} className="flex items-center justify-between gap-2 py-1.5">
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Icon className="size-4 text-slate-500 dark:text-slate-400" aria-hidden /> {label}
              </span>
              <Status icon={good ? ClipboardCheck : TriangleAlert} good={good}>
                {text}
              </Status>
            </li>
          ))}
        </ul>
      );
    case "settle":
      return (
        <div className="space-y-2 text-sm">
          <div>
            <p className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Target</span>
              <span className="font-medium tabular-nums">$10.0M</span>
            </p>
            <div className="mt-1 h-3 rounded-sm bg-slate-300 dark:bg-slate-600" />
          </div>
          <div>
            <p className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Spent</span>
              <span className="font-medium tabular-nums">$9.2M</span>
            </p>
            <div className="mt-1 h-3 w-[92%] rounded-sm bg-teal-700 dark:bg-teal-500" />
          </div>
          <p className="pt-1 text-lg font-semibold">$800,000 saved</p>
        </div>
      );
  }
}
