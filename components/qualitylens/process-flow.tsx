"use client";

import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { LANES, STAGES, type Stage } from "@/lib/process-flow";
import { DEMO_USERS } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Fixed canvas for the desktop diagram (snake layout: 3 rows of 3).
const W = 1000;
const H = 560;
const CW = 290;
const CH = 112;
const XS = [16, 355, 694];
const YS = [44, 224, 404];
const GRID: Record<number, [number, number]> = { 1: [0, 0], 2: [1, 0], 3: [2, 0], 4: [2, 1], 5: [1, 1], 6: [0, 1], 7: [0, 2], 8: [1, 2], 9: [2, 2] };
const pos = (n: number) => ({ x: XS[GRID[n][0]], y: YS[GRID[n][1]] });

function edgePath(from: number, to: number) {
  const a = pos(from);
  const b = pos(to);
  if (a.y === b.y) {
    const y = a.y + CH / 2;
    return b.x > a.x ? `M${a.x + CW} ${y} L${b.x - 6} ${y}` : `M${a.x} ${y} L${b.x + CW + 6} ${y}`;
  }
  // Left-column drops sit right of centre so they don't cross the lane labels.
  const x = a.x + (GRID[from][0] === 0 ? CW - 56 : CW / 2);
  return `M${x} ${a.y + CH} L${x} ${b.y - 6}`;
}

// An accepted chart goes back to the analytics engine as supplemental evidence.
const FEEDBACK = `M${XS[2] + CW} ${YS[2] + CH / 2} L${W - 14} ${YS[2] + CH / 2} L${W - 14} ${YS[0] + CH / 2} L${XS[2] + CW + 6} ${YS[0] + CH / 2}`;

export function ProcessFlow() {
  const [active, setActive] = useState(1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setActive((a) => {
        if (a >= 9) {
          setPlaying(false);
          return a;
        }
        return a + 1;
      });
    }, 1500);
    return () => clearInterval(t);
  }, [playing]);

  const play = () => {
    if (active >= 9) setActive(1);
    setPlaying(true);
  };
  const select = (n: number) => {
    setPlaying(false);
    setActive(n);
  };
  const stage = STAGES[active - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {playing ? (
          <Button variant="outline" onClick={() => setPlaying(false)}>
            <Pause className="size-4" aria-hidden /> Pause
          </Button>
        ) : (
          <Button onClick={play}>
            <Play className="size-4" aria-hidden /> {active >= 9 ? "Replay the flow" : "Play the flow"}
          </Button>
        )}
        <Button variant="ghost" onClick={() => select(1)} aria-label="Restart at step 1">
          <RotateCcw className="size-4" aria-hidden /> Restart
        </Button>
        <p className="text-sm text-slate-500" aria-live="polite">
          Step {active} of 9: <span className="font-medium text-slate-800 dark:text-slate-200">{stage.title}</span>
        </p>
      </div>

      {/* Desktop diagram */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 lg:block dark:border-slate-800 dark:bg-slate-900">
        <div className="relative mx-auto" style={{ width: W, height: H }}>
          <svg width={W} height={H} className="absolute inset-0" aria-hidden>
            <defs>
              {["idle", "on"].map((k) => (
                <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10 z" className={k === "on" ? "fill-teal-600" : "fill-slate-300 dark:fill-slate-600"} />
                </marker>
              ))}
            </defs>
            {STAGES.slice(0, -1).map((s) => {
              const on = s.n < active;
              const current = s.n === active - 1;
              return (
                <path
                  key={s.n}
                  d={edgePath(s.n, s.n + 1)}
                  fill="none"
                  strokeWidth={on ? 2.5 : 2}
                  markerEnd={`url(#arrow-${on ? "on" : "idle"})`}
                  className={cn(on ? "stroke-teal-600" : "stroke-slate-300 dark:stroke-slate-600", current && "flow-active")}
                />
              );
            })}
            <path
              d={FEEDBACK}
              fill="none"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              markerEnd={`url(#arrow-${active === 9 ? "on" : "idle"})`}
              className={active === 9 ? "stroke-teal-600" : "stroke-slate-300 dark:stroke-slate-600"}
            />
            <text x={W - 20} y={(YS[0] + YS[2]) / 2 + CH / 2} transform={`rotate(-90 ${W - 20} ${(YS[0] + YS[2]) / 2 + CH / 2})`} textAnchor="middle" className="fill-slate-500 text-[11px] font-medium dark:fill-slate-400">
              accepted charts close the gap
            </text>
          </svg>

          {(["data", "provider", "review"] as const).map((lane, i) => (
            <p key={lane} className="absolute text-[11px] font-semibold uppercase tracking-wider text-slate-400" style={{ left: XS[0], top: YS[i] - 24 }}>
              {LANES[lane]}
            </p>
          ))}

          {STAGES.map((s) => {
            const p = pos(s.n);
            return (
              <button
                key={s.n}
                onClick={() => select(s.n)}
                aria-pressed={active === s.n}
                aria-label={`Step ${s.n}: ${s.title}`}
                className={cn(
                  "absolute flex flex-col rounded-xl border bg-white p-3 text-left shadow-sm transition dark:bg-slate-900",
                  active === s.n
                    ? "border-teal-600 ring-2 ring-teal-600/40"
                    : s.n < active
                      ? "border-teal-300 dark:border-teal-800"
                      : "border-slate-200 hover:border-slate-400 dark:border-slate-700",
                )}
                style={{ left: p.x, top: p.y, width: CW, height: CH }}
              >
                <span className="flex items-center gap-2">
                  <StepDot n={s.n} state={active === s.n ? "active" : s.n < active ? "done" : "idle"} />
                  <span className="text-sm font-semibold leading-tight">{s.title}</span>
                </span>
                <span className="mt-1.5 text-xs leading-snug text-slate-600 dark:text-slate-400">{s.summary}</span>
                {s.live && <span className="mt-auto text-[10px] font-medium uppercase tracking-wide text-teal-700 dark:text-teal-400">Live in this demo</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile / tablet: vertical list */}
      <ol className="space-y-1 lg:hidden">
        {STAGES.map((s) => (
          <li key={s.n}>
            <button
              onClick={() => select(s.n)}
              aria-pressed={active === s.n}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border bg-white p-3 text-left dark:bg-slate-900",
                active === s.n ? "border-teal-600 ring-2 ring-teal-600/30" : "border-slate-200 dark:border-slate-700",
              )}
            >
              <StepDot n={s.n} state={active === s.n ? "active" : s.n < active ? "done" : "idle"} />
              <span>
                <span className="block text-sm font-semibold">{s.title}</span>
                <span className="block text-xs text-slate-600 dark:text-slate-400">{s.summary}</span>
              </span>
            </button>
            {s.n < 9 && <ArrowDown className="mx-auto my-0.5 size-4 text-slate-300" aria-hidden />}
          </li>
        ))}
      </ol>

      <StagePanel stage={stage} />
    </div>
  );
}

function StepDot({ n, state }: { n: number; state: "active" | "done" | "idle" }) {
  return (
    <span
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold",
        state === "active" && "bg-teal-700 text-white",
        state === "done" && "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
        state === "idle" && "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      )}
    >
      {n}
    </span>
  );
}

function StagePanel({ stage }: { stage: Stage }) {
  const router = useRouter();
  const user = useDemo((s) => s.user);
  const login = useDemo((s) => s.login);

  const goLive = () => {
    if (!stage.live) return;
    if (user?.role !== stage.live.role) login(stage.live.role);
    router.push(stage.live.href);
  };

  return (
    <Card aria-live="polite">
      <CardBody className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Step {stage.n} · {LANES[stage.lane]}
            </p>
            <h3 className="mt-1 text-lg font-semibold">{stage.title}</h3>
          </div>
          {stage.live && (
            <Button onClick={goLive} variant="outline">
              {stage.live.label}
              <span className="text-xs font-normal text-slate-500">as {DEMO_USERS[stage.live.role].name}</span>
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
        <div className="grid gap-6 md:grid-cols-[1.4fr_1fr_1.2fr]">
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">What happens</h4>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
              {stage.what.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </section>
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Systems</h4>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {stage.systems.map((s) => (
                <li key={s} className="rounded-md bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">
                  {s}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Why it matters</h4>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{stage.why}</p>
          </section>
        </div>
      </CardBody>
    </Card>
  );
}
