"use client";

import { AIReviewPanel, ChartViewer } from "@/components/qualitylens/ai-review-panel";
import { GapStatusBadge } from "@/components/qualitylens/gap-status";
import { RoleGuard } from "@/components/qualitylens/role-guard";
import { LinkButton } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { MEASURES } from "@/lib/measures";
import { canSeeMember } from "@/lib/selectors";
import { fullName, groupById, memberById } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, CheckCircle2, Clock, ShieldCheck, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function SubmissionPage() {
  return (
    <RoleGuard allow={["provider", "clinician"]}>
      <Submission />
    </RoleGuard>
  );
}

function Submission() {
  const { id } = useParams<{ id: string }>();
  const user = useDemo((s) => s.user);
  const sub = useDemo((s) => s.submissions.find((x) => x.id === id));
  const gap = useDemo((s) => s.gaps.find((g) => g.id === sub?.gapId));
  const audit = useDemo((s) => s.audit);
  const member = sub ? memberById(sub.memberId) : undefined;

  if (!sub || !gap || !member || !canSeeMember(user, member)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Submission not found</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">It may have been cleared by a demo reset.</p>
        <LinkButton href="/" variant="outline" className="mt-6">
          Home
        </LinkButton>
      </div>
    );
  }

  const group = groupById(member.providerGroupId)!;
  const decision = sub.clinicianDecision;
  const events = audit.filter((e) => e.gapId === gap.id).sort((a, b) => b.at.localeCompare(a.at));
  const isProvider = user?.role === "provider";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        {isProvider ? (
          <>
            <Link href="/dashboard" className="hover:text-teal-700">
              {group.name}
            </Link>
            <span aria-hidden>/</span>
            <Link href={`/members/${member.id}`} className="inline-flex items-center gap-1 hover:text-teal-700">
              <ArrowLeft className="size-3.5" aria-hidden /> {fullName(member)}
            </Link>
          </>
        ) : (
          <Link href="/review" className="inline-flex items-center gap-1 hover:text-teal-700">
            <ArrowLeft className="size-3.5" aria-hidden /> Review Queue
          </Link>
        )}
        <span aria-hidden>/</span>
        <span className="text-slate-900 dark:text-slate-100">{sub.measure} submission</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {sub.measure} chart review: {fullName(member)}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {MEASURES[sub.measure].name} · {group.name} · Submitted by {sub.submittedBy} on {formatDate(sub.submittedAt)} ·
            Service date {formatDate(sub.serviceDate)}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          Gap status: <GapStatusBadge gap={gap} />
          {!isProvider && !decision && (
            <LinkButton href={`/review/${sub.id}`} size="sm">
              Review this chart
            </LinkButton>
          )}
        </div>
      </div>

      <div data-tour="decision-banner">
        <DecisionBanner decision={decision} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_420px] [&>*]:min-w-0">
        <div className="space-y-6">
          <div data-tour="chart">
            <ChartViewer text={sub.documentText} review={sub.aiReview} name={sub.documentName} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Audit trail</CardTitle>
            </CardHeader>
            <CardBody>
              <ol className="space-y-4">
                {events.map((e) => (
                  <li key={e.id} className="border-l-2 border-slate-200 pl-3 dark:border-slate-700">
                    <p className="text-sm font-medium">{e.action}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(e.at).toLocaleString()} · {e.actor}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{e.detail}</p>
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>
        </div>
        <div className="space-y-6" data-tour="ai-panel">
          <AIReviewPanel review={sub.aiReview} />
        </div>
      </div>
    </div>
  );
}

function DecisionBanner({ decision }: { decision: ReturnType<typeof useDemo.getState>["submissions"][number]["clinicianDecision"] }) {
  if (!decision) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
        <Clock className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">Waiting for clinician review</p>
          <p className="mt-0.5">
            The AI result is advisory. The gap stays <strong>Pending review</strong> until a clinician on the review team accepts or
            rejects this chart. <ShieldCheck className="inline size-4" aria-hidden /> AI never closes a gap on its own.
          </p>
        </div>
      </div>
    );
  }
  const accepted = decision.decision === "Accepted";
  return (
    <div
      className={
        accepted
          ? "flex items-start gap-3 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200"
          : "flex items-start gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900 dark:border-red-700 dark:bg-red-950 dark:text-red-200"
      }
    >
      {accepted ? <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden /> : <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden />}
      <div>
        <p className="font-semibold">
          {accepted ? "Accepted: gap closed" : "Rejected: gap remains open"} · {decision.reviewer}, {formatDate(decision.decidedAt)}
        </p>
        <p className="mt-0.5">
          {[decision.reasonCode, decision.comment].filter(Boolean).join(" · ")}
          {decision.agreeWithAI ? " · Agreed with AI" : " · Overrode AI"}
        </p>
      </div>
    </div>
  );
}
