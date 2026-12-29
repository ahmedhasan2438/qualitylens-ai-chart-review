"use client";

import { ECOSYSTEM_FLOW } from "@/lib/flow-motion";
import { cn } from "@/lib/utils";
import { ELIGIBLE, hedisRate, JOURNEY, PARTICIPANTS, STARS, type Participant, type Perspective } from "@/lib/vbc";
import { ArrowLeft, ArrowRight, Building2, ChevronLeft, ChevronRight, Cpu, HeartPulse, Landmark, Star, Stethoscope, UserRound, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Flow } from "./flow";

const ICONS: Record<Participant, LucideIcon> = { cms: Landmark, payer: Building2, provider: Stethoscope, member: UserRound };
const ORDER: Participant[] = ["cms", "payer", "provider", "member"];
const VIEWS: Perspective[] = ["payer", "provider", "member"];

/* Same meanings as the rest of the page: gold money, green care, blue information. */
const LANES = {
  money: "text-amber-600 dark:text-amber-400",
  care: "text-emerald-700 dark:text-emerald-400",
  info: "text-sky-700 dark:text-sky-400",
} as const;
type LaneKind = keyof typeof LANES;

function Marker({ kind }: { kind: LaneKind }) {
  if (kind === "money")
    return <span className="grid size-5 place-items-center rounded-full border border-amber-700 bg-amber-400 text-xs font-semibold text-amber-950">$</span>;
  if (kind === "care")
    return (
      <span className="grid size-5 place-items-center rounded-full bg-emerald-700 text-white">
        <HeartPulse className="size-3.5" />
      </span>
    );
  return <span className="block size-3 rounded-full bg-sky-700 dark:bg-sky-300" />;
}

function Lane({ kind, part }: { kind: LaneKind; part: string }) {
  const back = kind === "info";
  const Head = back ? ChevronLeft : ChevronRight;
  return (
    <div className={cn("relative h-5", LANES[kind])}>
      <span className={cn("absolute inset-x-0.5 top-1/2 -translate-y-1/2 border-t-2 border-current", back && "border-dashed")} />
      <Head className={cn("absolute top-1/2 size-4 -translate-y-1/2", back ? "-left-1" : "-right-1")} strokeWidth={2.5} />
      <span data-flow={part} className={cn("absolute inset-0 flex items-center opacity-0", back ? "justify-end [--to:-100%]" : "[--to:100%]")}>
        <span className={back ? "translate-x-1/2" : "-translate-x-1/2"}>
          <Marker kind={kind} />
        </span>
      </span>
    </div>
  );
}

export function Ecosystem() {
  const [selected, setSelected] = useState<Participant>("payer");
  const p = PARTICIPANTS[selected];
  return (
    <div className="mt-8">
      <Flow tracks={ECOSYSTEM_FLOW} duration={9000} className="rounded-t-3xl bg-white px-2 pt-8 pb-6 sm:px-8 md:pt-12 dark:bg-slate-900">
        <div className="relative [--node:3.5rem] md:[--node:6rem]">
          {(["money", "money", "care"] as const).map((kind, i) => (
            <div
              key={i}
              aria-hidden
              className="absolute top-[calc(var(--node)/2)] flex w-[calc(25%-var(--node)-0.75rem)] -translate-y-1/2 flex-col gap-1 md:gap-3"
              style={{ left: `calc(${12.5 + 25 * i}% + var(--node) / 2 + 0.375rem)` }}
            >
              <Lane kind={kind} part={kind === "care" ? "care" : `money-${i + 1}`} />
              <Lane kind="info" part={`info-${i + 1}`} />
            </div>
          ))}
          <div className="grid grid-cols-4" role="group" aria-label="Choose a participant">
            {ORDER.map((id) => {
              const Icon = ICONS[id];
              const on = id === selected;
              return (
                <button key={id} type="button" aria-pressed={on} onClick={() => setSelected(id)} className="group mx-auto flex cursor-pointer flex-col items-center gap-2 rounded-2xl">
                  <span
                    className={cn(
                      "grid size-(--node) place-items-center rounded-full transition-[background-color,color,transform] duration-150 group-active:scale-[0.97] motion-reduce:transition-none",
                      on
                        ? "bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950"
                        : "bg-teal-100 text-teal-900 group-hover:bg-teal-200 dark:bg-teal-900 dark:text-teal-100 dark:group-hover:bg-teal-800",
                    )}
                  >
                    <Icon className="size-1/2" aria-hidden />
                  </span>
                  <span className={cn("font-medium underline-offset-8 md:text-lg", on && "font-semibold underline decoration-teal-700 decoration-2 dark:decoration-teal-300")}>
                    {PARTICIPANTS[id].name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2" aria-label="What moves between them">
          {(
            [
              ["money", "Payments"],
              ["care", "Care"],
              ["info", "Information coming back"],
            ] as const
          ).map(([kind, label]) => (
            <li key={kind} className="flex items-center gap-2">
              <span aria-hidden>
                <Marker kind={kind} />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </Flow>
      <div aria-live="polite" className="grid gap-8 rounded-b-3xl bg-teal-100 p-5 sm:p-8 lg:grid-cols-[1.1fr_1fr_1fr] dark:bg-teal-950">
        <div>
          <h3 className="text-2xl font-semibold">{p.name}</h3>
          <p className="mt-2 text-lg text-pretty">{p.what}</p>
          <p className="mt-4 text-pretty text-slate-800 dark:text-slate-200">{p.note}</p>
        </div>
        {p.lists.map(([title, items]) => (
          <div key={title}>
            <h4 className="font-semibold">{title}</h4>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-teal-700 dark:marker:text-teal-300">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const GAP_COLOR = {
  "Not checked yet": "bg-slate-200 text-slate-900",
  Open: "bg-red-100 text-red-900",
  "Test done, not confirmed": "bg-amber-200 text-amber-950",
  Closed: "bg-emerald-200 text-emerald-950",
} as const;

export function Journey() {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<Perspective>("payer");
  const step = JOURNEY[index];
  const last = JOURNEY.length - 1;
  const arrow =
    "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/50 px-5 font-medium transition-[background-color,transform] duration-150 hover:bg-white/10 active:scale-[0.97] disabled:cursor-default disabled:opacity-45 disabled:hover:bg-transparent motion-reduce:transition-none";

  return (
    <div className="mt-8 grid overflow-hidden rounded-3xl bg-teal-800 text-white lg:grid-cols-[17rem_1fr]">
      <ol className="grid grid-cols-5 gap-1 bg-teal-900 p-3 lg:grid-cols-1 lg:p-4" aria-label="Steps in John's journey">
        {JOURNEY.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              aria-current={i === index ? "step" : undefined}
              onClick={() => setIndex(i)}
              className={cn(
                "flex min-h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-xl px-2 text-left font-medium lg:justify-start",
                i === index ? "bg-white text-teal-950" : "hover:bg-teal-800",
              )}
            >
              <span className="w-5 text-center tabular-nums">{i + 1}</span>
              <span className="sr-only lg:not-sr-only">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="flex flex-col p-5 sm:p-8 lg:p-10">
        <div aria-live="polite">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
            John&apos;s diabetes test
            <span className={cn("rounded-full px-3 py-1 font-semibold", GAP_COLOR[step.gap])}>{step.gap}</span>
          </p>
          <h3 className="mt-5 text-3xl font-semibold tracking-tight md:text-4xl">
            {index + 1}. {step.title}
          </h3>
          <p className="mt-3 max-w-2xl text-lg text-pretty text-teal-50 md:min-h-14">{step.summary}</p>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-1 rounded-2xl bg-teal-900 p-1" role="group" aria-label="See this step as">
          {VIEWS.map((id) => {
            const Icon = ICONS[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={cn(
                  "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl font-medium",
                  view === id ? "bg-amber-400 text-amber-950" : "hover:bg-teal-800",
                )}
              >
                <Icon className="hidden size-5 sm:block" aria-hidden />
                {PARTICIPANTS[id].name}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="mt-4 min-h-24 text-xl font-medium text-pretty md:min-h-16 md:text-2xl">
          {step.views[view]}
        </p>

        <div className="mt-6 grid gap-5 border-t border-teal-600 pt-5 sm:grid-cols-2">
          <div>
            <h4 className="font-semibold">Who takes part</h4>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {step.who.map((id) => {
                const Icon = ICONS[id];
                return (
                  <li key={id} className="flex items-center gap-1.5">
                    <Icon className="size-4" aria-hidden />
                    {PARTICIPANTS[id].name}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="sm:min-h-24">
            <h4 className="flex items-center gap-1.5 font-semibold">
              <Cpu className="size-4" aria-hidden />
              {step.tech[0]}
            </h4>
            <p className="mt-2 text-pretty text-teal-50">{step.tech[1]}</p>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <button type="button" className={arrow} disabled={index === 0} onClick={() => setIndex(index - 1)}>
            <ArrowLeft className="size-4" aria-hidden />
            Back
          </button>
          <span className="tabular-nums">
            {index + 1} of {JOURNEY.length}
          </span>
          <button type="button" className={arrow} disabled={index === last} onClick={() => setIndex(index + 1)}>
            Next
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

export function RateExplorer() {
  const [completed, setCompleted] = useState(800);
  const open = ELIGIBLE - completed;
  const n = (value: number) => value.toLocaleString("en-US");
  return (
    <div className="grid items-center gap-8 rounded-3xl bg-sky-100 p-5 sm:p-8 lg:grid-cols-2 lg:gap-12 dark:bg-sky-950">
      <div>
        <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-20 lg:grid-cols-10" aria-hidden>
          {Array.from({ length: 100 }, (_, i) => (
            <span
              key={i}
              className={cn(
                "mx-auto aspect-square w-full max-w-8 rounded-full border-2",
                i < completed / 10 ? "border-sky-700 bg-sky-700 dark:border-sky-300 dark:bg-sky-300" : "border-orange-700 dark:border-orange-300",
              )}
            />
          ))}
        </div>
        <p className="mt-3">Each dot is 10 members.</p>
      </div>
      <div>
        <label htmlFor="completed" className="text-lg font-semibold">
          Move the slider: how many members got their screening?
        </label>
        <input
          id="completed"
          type="range"
          min={0}
          max={ELIGIBLE}
          step={10}
          value={completed}
          aria-valuetext={`${n(completed)} members, a rate of ${hedisRate(completed)}%`}
          onChange={(e) => setCompleted(Number(e.target.value))}
          className="mt-3 h-11 w-full cursor-pointer accent-sky-700 dark:accent-sky-300"
        />
        <dl className="mt-3 divide-y divide-sky-300 dark:divide-sky-800">
          {(
            [
              ["Numerator", "got the screening", n(completed), "bg-sky-700 dark:bg-sky-300"],
              ["Denominator", "should get it", n(ELIGIBLE), null],
              ["Care gaps", "still missing it", n(open), "border-2 border-orange-700 dark:border-orange-300"],
            ] as const
          ).map(([term, text, value, dot]) => (
            <div key={term} className="flex items-baseline justify-between gap-4 py-3">
              <dt>
                {dot && <span className={cn("mr-2 inline-block size-3 rounded-full", dot)} aria-hidden />}
                <span className="font-semibold">{term}</span>: {text}
              </dt>
              <dd className="text-xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4 pt-4">
            <dt>
              <span className="font-semibold">HEDIS rate</span>: {n(completed)} ÷ {n(ELIGIBLE)}
            </dt>
            <dd className="text-5xl font-semibold tabular-nums">{hedisRate(completed)}%</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function StarScale() {
  const [stars, setStars] = useState(4);
  return (
    <div className="rounded-3xl bg-amber-200 p-5 text-center sm:p-10 dark:bg-[#4a3a05]">
      <div className="flex justify-center" role="group" aria-label="Pick a rating">
        {STARS.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={stars === i + 1}
            aria-label={`${i + 1} ${i ? "stars" : "star"}: ${label}`}
            onClick={() => setStars(i + 1)}
            className="cursor-pointer rounded-xl p-1.5 transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none sm:p-2"
          >
            <Star
              className={cn("size-[min(2.75rem,11vw)] stroke-amber-900 sm:size-16 dark:stroke-amber-300", i < stars ? "fill-amber-500 dark:fill-amber-300" : "fill-transparent")}
              strokeWidth={1.25}
              aria-hidden
            />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 text-2xl font-semibold">
        {stars} {stars === 1 ? "star" : "stars"}: {STARS[stars - 1]}
      </p>
    </div>
  );
}
