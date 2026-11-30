import { Badge, type Tone } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { CONFIDENCE_FLOOR } from "@/lib/ai/review";
import type { AIReview, AIStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Cpu, Sparkles, XCircle } from "lucide-react";

const STATUS: Record<AIStatus, { tone: Tone; icon: typeof CheckCircle2 }> = {
  Met: { tone: "green", icon: CheckCircle2 },
  "Not Met": { tone: "red", icon: XCircle },
  "Needs Human Review": { tone: "amber", icon: AlertTriangle },
};

export function AIStatusBadge({ status, large }: { status: AIStatus; large?: boolean }) {
  const { tone, icon: Icon } = STATUS[status];
  return (
    <Badge tone={tone} className={cn(large && "px-3 py-1 text-sm")}>
      <Icon className={large ? "size-4" : "size-3"} aria-hidden />
      {status}
    </Badge>
  );
}

export function ConfidenceMeter({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = value >= 0.85 ? "bg-emerald-600" : value >= CONFIDENCE_FLOOR ? "bg-teal-600" : "bg-amber-500";
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-slate-600 dark:text-slate-400">AI confidence</span>
        <span className="text-2xl font-semibold tabular-nums">{pct}%</span>
      </div>
      <div
        className="relative mt-1.5 h-2 rounded-full bg-slate-200 dark:bg-slate-700"
        role="meter"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="AI confidence"
      >
        <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
        <div
          className="absolute -top-1 h-4 w-px bg-slate-500"
          style={{ left: `${CONFIDENCE_FLOOR * 100}%` }}
          title={`Below ${CONFIDENCE_FLOOR * 100}% always goes to human review`}
          aria-hidden
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">Marker: {CONFIDENCE_FLOOR * 100}% floor. Anything below it always goes to human review.</p>
    </div>
  );
}

/** Chart text with every evidence quote highlighted in place. */
export function ChartViewer({ text, review, name }: { text: string; review: AIReview; name: string }) {
  const quotes = [...new Set(review.evidence.map((e) => e.quote))].filter((q) => text.includes(q));
  const tone = (q: string) => {
    const el = review.evidence.find((e) => e.quote === q)!.element;
    return /only|conflicting|screening/i.test(el)
      ? "bg-amber-200/70 dark:bg-amber-500/30"
      : "bg-emerald-200/70 dark:bg-emerald-500/30";
  };

  const parts: { t: string; q?: string }[] = [];
  let rest = text;
  while (rest.length) {
    let best: { i: number; q: string } | undefined;
    for (const q of quotes) {
      const i = rest.indexOf(q);
      if (i >= 0 && (!best || i < best.i)) best = { i, q };
    }
    if (!best) {
      parts.push({ t: rest });
      break;
    }
    if (best.i > 0) parts.push({ t: rest.slice(0, best.i) });
    parts.push({ t: best.q, q: best.q });
    rest = rest.slice(best.i + best.q.length);
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between gap-2">
        <CardTitle>Submitted chart</CardTitle>
        <span className="truncate font-mono text-xs text-slate-500">{name}</span>
      </CardHeader>
      <CardBody>
        <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
          {parts.map((p, i) =>
            p.q ? (
              <mark key={i} className={cn("rounded px-0.5 text-inherit", tone(p.q))}>
                {p.t}
              </mark>
            ) : (
              <span key={i}>{p.t}</span>
            ),
          )}
        </pre>
        <p className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block size-3 rounded bg-emerald-200 dark:bg-emerald-500/40" aria-hidden /> Supporting evidence
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block size-3 rounded bg-amber-200 dark:bg-amber-500/40" aria-hidden /> Doesn&apos;t count / conflicting
          </span>
        </p>
      </CardBody>
    </Card>
  );
}

export function AIReviewPanel({ review }: { review: AIReview }) {
  return (
    <Card>
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-4 text-teal-700" aria-hidden /> AI chart review
        </CardTitle>
        <AIStatusBadge status={review.status} large />
      </CardHeader>
      <CardBody className="space-y-5">
        <ConfidenceMeter value={review.confidence} />
        <p className="text-sm text-slate-800 dark:text-slate-200">{review.reason}</p>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Evidence extracted</h3>
          {review.evidence.length ? (
            <ul className="mt-2 space-y-2">
              {review.evidence.map((e, i) => (
                <li key={i} className="rounded-md border border-slate-200 p-2.5 text-sm dark:border-slate-700">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{e.element}</span>
                    {e.date && <span>{e.date}</span>}
                  </div>
                  <q className="mt-1 block font-mono text-xs">{e.quote}</q>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No relevant evidence found.</p>
          )}
        </section>

        {review.missingElements.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Missing for compliance</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-800 dark:text-red-300">
              {review.missingElements.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Measure logic checks (deterministic)</h3>
          <ul className="mt-2 divide-y divide-slate-100 text-sm dark:divide-slate-800">
            {review.ruleChecks.map((c) => (
              <li key={c.rule} className="flex gap-2 py-2">
                {c.passed ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-label="Passed" />
                ) : (
                  <XCircle className="mt-0.5 size-4 shrink-0 text-red-600" aria-label="Failed" />
                )}
                <span>
                  <span className="font-medium">{c.rule}</span>
                  <span className="block text-xs text-slate-500">{c.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <p className="flex items-start gap-2 rounded-md bg-slate-50 p-2.5 text-xs text-slate-500 dark:bg-slate-800/50">
          <Cpu className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>
            Engine: {review.engine} · Model: {review.modelVersion} · Prompt: {review.promptVersion}
          </span>
        </p>
      </CardBody>
    </Card>
  );
}
