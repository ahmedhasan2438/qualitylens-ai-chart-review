"use client";

import { cn } from "@/lib/utils";
import { ACTORS, directionOn, FLOWS, LINKS, type ActorId, type FlowId } from "@/lib/vbc-map";
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  CircleDollarSign,
  FileText,
  HandHeart,
  HeartPulse,
  Landmark,
  Pill,
  Scale,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

const FLOW_ICON: Record<FlowId, LucideIcon> = { money: CircleDollarSign, data: FileText, care: HeartPulse, risk: Scale };

/**
 * A 3 by 4 grid of people with narrow tracks between them for the connectors.
 * Odd lines hold people, even lines hold connectors, so nothing is measured or drawn by hand.
 */
const PLACE: Record<ActorId, { icon: LucideIcon; cell: string }> = {
  funders: { icon: Landmark, cell: "col-[1/4] row-[1]" },
  makers: { icon: Pill, cell: "col-[5] row-[1]" },
  community: { icon: HandHeart, cell: "col-[1] row-[3/8]" },
  plan: { icon: ShieldCheck, cell: "col-[3/6] row-[3]" },
  team: { icon: Stethoscope, cell: "col-[3] row-[5]" },
  enabler: { icon: Wrench, cell: "col-[5] row-[5]" },
  patient: { icon: UserRound, cell: "col-[3/6] row-[7]" },
};

/** One per entry in LINKS, in the same order. */
const CONNECTOR: { cell: string; vertical: boolean }[] = [
  { cell: "col-[3] row-[2]", vertical: true },
  { cell: "col-[5] row-[2]", vertical: true },
  { cell: "col-[2] row-[3]", vertical: false },
  { cell: "col-[3] row-[4]", vertical: true },
  { cell: "col-[5] row-[4]", vertical: true },
  { cell: "col-[2] row-[5]", vertical: false },
  { cell: "col-[4] row-[5]", vertical: false },
  { cell: "col-[2] row-[7]", vertical: false },
  { cell: "col-[3] row-[6]", vertical: true },
];

const ARROW = {
  vertical: { forward: ArrowDown, back: ArrowUp, both: ArrowUpDown },
  horizontal: { forward: ArrowRight, back: ArrowLeft, both: ArrowLeftRight },
};

type Focus = { flow: FlowId } | { actor: ActorId };

export function EcosystemMap() {
  const [focus, setFocus] = useState<Focus>({ flow: "money" });
  const flow = "flow" in focus ? FLOWS.find((f) => f.id === focus.flow)! : null;
  const actor = "actor" in focus ? ACTORS[focus.actor] : null;

  const involved = (id: ActorId) =>
    flow ? flow.steps.some((s) => s.from === id || s.to === id) : id === actor!.id || LINKS.some((l) => l.some((x) => x === id) && l.some((x) => x === actor!.id));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
      <div>
        <div role="group" aria-label="Follow one thing through the ecosystem" className="mb-5 flex flex-wrap items-center gap-2">
          <span className="w-full font-medium sm:mr-1 sm:w-auto">Follow the</span>
          {FLOWS.map((f) => {
            const Icon = FLOW_ICON[f.id];
            const on = flow?.id === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => setFocus({ flow: f.id })}
                className={cn(
                  "vbc-press inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 text-sm font-medium sm:flex-none sm:gap-2 sm:px-4",
                  on
                    ? "border-teal-700 bg-teal-700 text-white"
                    : "vbc-idle border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
                )}
              >
                <Icon className="size-4" aria-hidden /> {f.name}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Everyone in the ecosystem"
          className="grid grid-cols-[minmax(0,1fr)_1.75rem_minmax(0,1fr)_1.75rem_minmax(0,1fr)] grid-rows-[auto_2.25rem_auto_2.25rem_auto_2.25rem_auto] sm:grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)_3.5rem_minmax(0,1fr)] sm:grid-rows-[auto_3rem_auto_3rem_auto_3rem_auto]"
        >
          {LINKS.map((link, i) => {
            const { cell, vertical } = CONNECTOR[i];
            const dir = flow ? directionOn(flow, link) : null;
            const on = flow ? dir !== null : link.some((x) => x === actor!.id);
            const Arrow = dir && ARROW[vertical ? "vertical" : "horizontal"][dir];
            return (
              <span key={link.join()} aria-hidden className={cn("relative grid place-items-center", cell)}>
                <span
                  className={cn(
                    "absolute rounded-full",
                    vertical ? "inset-y-0 left-1/2 -translate-x-1/2" : "inset-x-0 top-1/2 -translate-y-1/2",
                    on ? "bg-teal-700 dark:bg-teal-500" : "bg-slate-200 dark:bg-slate-700",
                    vertical ? (on ? "w-[3px]" : "w-0.5") : on ? "h-[3px]" : "h-0.5",
                  )}
                />
                {Arrow && (
                  <span key={flow!.id} className="vbc-arrow relative grid size-6 place-items-center rounded-full bg-teal-700 text-white sm:size-7">
                    <Arrow className="size-4" strokeWidth={2.5} />
                  </span>
                )}
              </span>
            );
          })}
          {(Object.keys(PLACE) as ActorId[]).map((id) => {
            const { icon: Icon, cell } = PLACE[id];
            const on = actor?.id === id;
            const lit = involved(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setFocus({ actor: id })}
                className={cn(
                  "vbc-press flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl border-2 px-1.5 py-3 text-center text-[13px] leading-tight font-medium sm:min-h-24 sm:text-base",
                  cell,
                  on
                    ? "border-teal-700 bg-teal-700 text-white"
                    : lit
                      ? "border-teal-700 bg-white text-slate-900 dark:border-teal-500 dark:bg-slate-900 dark:text-white"
                      : "vbc-idle border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400",
                )}
              >
                <Icon className={cn("size-6", !on && lit && "text-teal-700 dark:text-teal-400")} aria-hidden />
                {ACTORS[id].name}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Choose anyone on the map to see their part.</p>
      </div>

      <div aria-live="polite" className="lg:min-h-[35rem]">
        {flow && (
          <div key={flow.id} className="vbc-swap">
            <h3 className="text-2xl font-semibold tracking-tight text-balance">{flow.title}</h3>
            <p className="mt-3 text-slate-700 dark:text-slate-300">{flow.summary}</p>
            <ol className="mt-5 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {flow.steps.map((s) => {
                const Arrow = s.both ? ArrowLeftRight : ArrowRight;
                return (
                  <li key={s.from + s.to} className="py-3">
                    <p className="flex flex-wrap items-center gap-x-1.5 font-medium">
                      {ACTORS[s.from].name}
                      <Arrow className="size-4 text-teal-700 dark:text-teal-400" aria-hidden />
                      <span className="sr-only">{s.both ? "and" : "to"}</span>
                      {ACTORS[s.to].name}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">{s.what}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        {actor && (
          <div key={actor.id} className="vbc-swap">
            <h3 className="text-2xl font-semibold tracking-tight text-balance">{actor.name}</h3>
            <p className="mt-1 text-slate-600 dark:text-slate-400">{actor.who}</p>
            <p className="mt-4 text-slate-700 dark:text-slate-300">{actor.does}</p>
            <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {(
                [
                  ["Gives", actor.gives],
                  ["Gets", actor.gets],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[4rem_minmax(0,1fr)] py-3">
                  <dt className="font-medium">{k}</dt>
                  <dd className="text-slate-700 dark:text-slate-300">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex gap-3 rounded-xl bg-teal-50 p-4 dark:bg-teal-950/60">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-teal-700 font-semibold text-white" aria-hidden>
                M
              </span>
              <p className="text-teal-950 dark:text-teal-50">{actor.maria}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
