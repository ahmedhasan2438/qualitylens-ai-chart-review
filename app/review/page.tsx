"use client";

import { AIStatusBadge } from "@/components/qualitylens/ai-review-panel";
import { RoleGuard } from "@/components/qualitylens/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { fullName, groupById, memberById } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import type { AIStatus, ChartSubmission, MeasureCode } from "@/lib/types";
import { SLA_DAYS, slaBadge } from "@/lib/sla";
import { ageInDays, cn, formatDate } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function ReviewQueuePage() {
  return (
    <RoleGuard allow={["clinician"]}>
      <Queue />
    </RoleGuard>
  );
}

type Sort = "oldest" | "confidence";

function Queue() {
  const submissions = useDemo((s) => s.submissions);
  const [tab, setTab] = useState<"pending" | "decided">("pending");
  const [sort, setSort] = useState<Sort>("oldest");
  const [measure, setMeasure] = useState<MeasureCode | "all">("all");
  const [ai, setAi] = useState<AIStatus | "all">("all");

  const pending = submissions.filter((s) => !s.clinicianDecision);
  const decided = submissions.filter((s) => s.clinicianDecision);
  const overdue = pending.filter((s) => ageInDays(s.submittedAt) > SLA_DAYS).length;
  const agreed = decided.filter((s) => s.clinicianDecision!.agreeWithAI).length;

  const rows = (tab === "pending" ? pending : decided)
    .filter((s) => (measure === "all" || s.measure === measure) && (ai === "all" || s.aiReview.status === ai))
    .sort((a, b) =>
      tab === "decided"
        ? b.clinicianDecision!.decidedAt.localeCompare(a.clinicianDecision!.decidedAt)
        : sort === "oldest"
          ? a.submittedAt.localeCompare(b.submittedAt)
          : a.aiReview.confidence - b.aiReview.confidence,
    );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Clinical review team · All provider groups</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Chart review queue</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
          Every submitted chart arrives here with the AI&apos;s assessment. You make the decision: accepting closes the care gap
          for the measurement year, and rejecting keeps it open.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label="Awaiting review" value={pending.length} hint={`Target: decide within ${SLA_DAYS} days`} />
        <Kpi label="Past SLA" value={overdue} hint="Older than target" tone={overdue ? "text-red-700 dark:text-red-400" : undefined} />
        <Kpi label="Decided" value={decided.length} hint="This session" />
        <Kpi
          label="Agreed with AI"
          value={decided.length ? `${Math.round((agreed / decided.length) * 100)}%` : "–"}
          hint="Reviewer agreement rate"
        />
      </div>

      <Card>
        <CardHeader className="flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Queue" className="mr-auto flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(["pending", "decided"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  "rounded-md px-3 py-1 text-sm font-medium text-slate-600 dark:text-slate-300",
                  tab === t && "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white",
                )}
              >
                {t === "pending" ? `Pending (${pending.length})` : `Decided (${decided.length})`}
              </button>
            ))}
          </div>
          <Select label="Filter by measure" value={measure} onChange={(v) => setMeasure(v as MeasureCode | "all")} options={[["all", "All measures"], ["KED", "KED"], ["EED", "EED"]]} />
          <Select
            label="Filter by AI result"
            value={ai}
            onChange={(v) => setAi(v as AIStatus | "all")}
            options={[["all", "All AI results"], ["Met", "Met"], ["Not Met", "Not Met"], ["Needs Human Review", "Needs Human Review"]]}
          />
          {tab === "pending" && (
            <Select label="Sort" value={sort} onChange={(v) => setSort(v as Sort)} options={[["oldest", "Oldest first"], ["confidence", "Lowest AI confidence first"]]} />
          )}
        </CardHeader>

        <div className="relative overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-medium">Member</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Provider group</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Measure</th>
                <th scope="col" className="px-3 py-2.5 font-medium">AI result</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Confidence</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{tab === "pending" ? "Submitted / SLA" : "Decision"}</th>
                <th scope="col" className="px-5 py-2.5"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((s) => (
                <Row key={s.id} s={s} />
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    {tab === "pending" ? "Nothing waiting for review. Nice work." : "No decisions yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Row({ s }: { s: ChartSubmission }) {
  const m = memberById(s.memberId)!;
  const d = s.clinicianDecision;
  const sla = slaBadge(s.submittedAt);
  return (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
      <td className="px-5 py-3">
        <Link
          href={`/review/${s.id}`}
          data-tour={d ? undefined : `queue-${s.gapId}`}
          className="font-medium hover:text-teal-700 hover:underline"
        >
          {fullName(m)}
        </Link>
        <div className="text-xs text-slate-500">{m.memberId}</div>
      </td>
      <td className="px-3 py-3 text-slate-600 dark:text-slate-300">{groupById(m.providerGroupId)!.name}</td>
      <td className="px-3 py-3 font-semibold">{s.measure}</td>
      <td className="px-3 py-3">
        <AIStatusBadge status={s.aiReview.status} />
      </td>
      <td className="px-3 py-3 text-right tabular-nums">{Math.round(s.aiReview.confidence * 100)}%</td>
      <td className="px-3 py-3">
        {d ? (
          <div className="flex flex-col gap-1">
            <Badge tone={d.decision === "Accepted" ? "green" : "red"} className="self-start">
              {d.decision === "Accepted" ? "Accepted: gap closed" : "Rejected: gap open"}
            </Badge>
            <span className="text-xs text-slate-500">
              {d.agreeWithAI ? "Agreed with AI" : "Overrode AI"} · {formatDate(d.decidedAt)}
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-slate-600 dark:text-slate-300">
              {formatDate(s.submittedAt)} · {s.submittedBy}
            </span>
            <Badge tone={sla.tone} className="self-start">
              {sla.label}
            </Badge>
          </div>
        )}
      </td>
      <td className="px-5 py-3 text-right">
        <Link href={`/review/${s.id}`} className="inline-flex items-center text-teal-700 hover:underline dark:text-teal-400" aria-label={`Open ${fullName(m)} ${s.measure} review`}>
          {d ? "View" : "Review"} <ChevronRight className="size-4" aria-hidden />
        </Link>
      </td>
    </tr>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-950"
    >
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}

function Kpi({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint: string; tone?: string }) {
  return (
    <Card>
      <CardBody>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className={cn("mt-1 text-3xl font-semibold tabular-nums", tone)}>{value}</p>
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      </CardBody>
    </Card>
  );
}
