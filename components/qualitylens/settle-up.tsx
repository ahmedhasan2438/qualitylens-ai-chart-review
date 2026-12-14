"use client";

import { SETTLEMENT, settle, type SettlementInput, type SettlementResult } from "@/lib/vbc";
import { cn } from "@/lib/utils";
import { useState } from "react";

const MIN = 8_500_000;
const MAX = 11_500_000;
const { target, fees } = SETTLEMENT;

const usd = (n: number) => `$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
const pos = (n: number) => ((n - MIN) / (MAX - MIN)) * 100;

const PRESETS = [
  { label: "Maria's group", value: 9_200_000 },
  { label: "Nearly on target", value: 9_900_000 },
  { label: "Over target", value: 10_600_000 },
];

function describe(r: SettlementResult, { qualityMet, sharesLosses }: SettlementInput): [headline: string, note: string] {
  const gap = usd(r.difference);
  if (r.outcome === "too-close") {
    return [
      r.difference === 0 ? "The group landed exactly on target" : `The group was within ${gap} of the target`,
      "A gap this small could be luck, so no money changes hands.",
    ];
  }
  if (r.outcome === "saved") {
    return [
      `The group spent ${gap} less than the target`,
      qualityMet
        ? "Quality goals were met, so the care team earns its full half."
        : "Quality goals were missed, so the care team's share drops from half to a quarter.",
    ];
  }
  return [
    `The group spent ${gap} more than the target`,
    sharesLosses
      ? "This contract shares losses, so the care team pays back half."
      : "This contract shares savings only, so the health plan covers all of it.",
  ];
}

export function SettleUp() {
  const [actual, setActual] = useState(9_200_000);
  const [qualityMet, setQualityMet] = useState(true);
  const [sharesLosses, setSharesLosses] = useState(false);
  const input = { actual, qualityMet, sharesLosses };
  const r = settle(input);
  const [headline, note] = describe(r, input);

  const gap = Math.abs(r.difference);
  const teamPart = gap ? Math.abs(r.team) / gap : 0;
  const from = pos(Math.min(actual, target));
  const over = r.outcome === "over";
  const teamColor = over ? "bg-amber-600" : "bg-teal-700 dark:bg-teal-500";
  const planColor = over ? "bg-amber-300 dark:bg-amber-800" : "bg-teal-300 dark:bg-teal-800";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <div className="space-y-7">
        <div>
          <label htmlFor="vbc-actual" className="flex items-baseline justify-between gap-4 font-medium">
            What the group&apos;s care cost
            <output htmlFor="vbc-actual" className="text-xl font-semibold tabular-nums">
              {usd(actual)}
            </output>
          </label>
          <input
            id="vbc-actual"
            type="range"
            min={MIN}
            max={MAX}
            step={50_000}
            value={actual}
            aria-valuetext={usd(actual)}
            onChange={(e) => setActual(Number(e.target.value))}
            className="mt-2 h-11 w-full cursor-pointer accent-teal-700 dark:accent-teal-500"
          />
          <div className="mt-1 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                aria-pressed={actual === p.value}
                onClick={() => setActual(p.value)}
                className={cn(
                  "vbc-press h-11 rounded-lg border px-3 text-sm font-medium",
                  actual === p.value
                    ? "border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950 dark:text-teal-100"
                    : "vbc-idle border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <Check
          checked={qualityMet}
          onChange={setQualityMet}
          title="Quality goals met"
          hint="Such as eye exams, blood sugar and blood pressure control."
        />
        <Check checked={sharesLosses} onChange={setSharesLosses} title="Care team shares losses too" hint="Known as a two-sided contract." />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-slate-900">
        <div aria-live="polite">
          <h3 className="min-h-14 text-xl font-semibold text-balance sm:min-h-0">{headline}</h3>
          <p className="mt-1 min-h-12 text-slate-600 dark:text-slate-400">{note}</p>
        </div>

        {/* The gap between target and actual, split by who gets or covers it. Follows the slider with no easing. */}
        <div className="relative mt-9 mb-8" aria-hidden>
          <div className="relative h-10 overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800">
            <div className="absolute inset-y-0 left-0 bg-slate-300 dark:bg-slate-600" style={{ width: `${from}%` }} />
            <div className="absolute inset-y-0 flex" style={{ left: `${from}%`, width: `${(gap / (MAX - MIN)) * 100}%` }}>
              {r.outcome === "too-close" ? (
                <div className="vbc-hatch w-full" />
              ) : (
                <>
                  <div className={teamColor} style={{ width: `${teamPart * 100}%` }} />
                  <div className={cn("flex-1", planColor)} />
                </>
              )}
            </div>
          </div>
          <div className="absolute -top-2 -bottom-2 w-0.5 bg-slate-900 dark:bg-white" style={{ left: `${pos(target)}%` }} />
          <span
            className="absolute -top-8 -translate-x-1/2 text-sm font-medium whitespace-nowrap"
            style={{ left: `${pos(target)}%` }}
          >
            $10M target
          </span>
        </div>

        {r.outcome === "too-close" ? (
          <p className="min-h-16 text-3xl font-semibold tracking-tight">No payment either way</p>
        ) : (
          <dl className="grid min-h-16 grid-cols-2 gap-x-6">
            <Amount swatch={teamColor} label={r.team < 0 || over ? "Care team pays back" : "Care team receives"} value={usd(r.team)} />
            <Amount swatch={planColor} label={r.plan < 0 ? "Health plan covers" : "Health plan keeps"} value={usd(r.plan)} />
          </dl>
        )}
        <p className="mt-5 border-t border-slate-200 pt-4 text-slate-700 dark:border-slate-800 dark:text-slate-300">
          The plan also paid {usd(fees)} in care management fees during the year, so it ends{" "}
          <strong className="font-semibold text-slate-900 tabular-nums dark:text-white">
            {usd(r.planNet)} {r.planNet < 0 ? "behind" : "ahead"}
          </strong>
          .
        </p>
      </div>
    </div>
  );
}

function Amount({ swatch, label, value }: { swatch: string; label: string; value: string }) {
  return (
    <div className="flex flex-col justify-between">
      <dt className="flex gap-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
        <span className={cn("mt-1 size-3 shrink-0 rounded-sm sm:mt-1.5", swatch)} aria-hidden /> {label}
      </dt>
      <dd className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{value}</dd>
    </div>
  );
}

function Check({
  checked,
  onChange,
  title,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  hint: string;
}) {
  return (
    <label className="flex cursor-pointer gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-teal-700 dark:accent-teal-500"
      />
      <span>
        <span className="font-medium">{title}</span>
        <span className="block text-sm text-slate-600 dark:text-slate-400">{hint}</span>
      </span>
    </label>
  );
}
