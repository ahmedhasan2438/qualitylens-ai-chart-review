"use client";

import { AIReviewPanel, AIStatusBadge, ChartViewer } from "@/components/qualitylens/ai-review-panel";
import { GapStatusBadge } from "@/components/qualitylens/gap-status";
import { RoleGuard } from "@/components/qualitylens/role-guard";
import { Badge } from "@/components/ui/badge";
import { Button, LinkButton } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { MEASURES } from "@/lib/measures";
import { fullName, groupById, memberById } from "@/lib/seed";
import { slaBadge } from "@/lib/sla";
import { useDemo } from "@/lib/store";
import type { RejectReason } from "@/lib/types";
import { MEASUREMENT_YEAR, ageOn, cn, formatDate } from "@/lib/utils";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function ClinicianReviewPage() {
  return (
    <RoleGuard allow={["clinician"]}>
      <Review />
    </RoleGuard>
  );
}

const REJECT_REASONS: RejectReason[] = [
  "Insufficient documentation",
  "Test ordered, not resulted",
  "Service date outside measurement year",
  "Non-qualifying exam or provider",
  "Wrong member or illegible chart",
  "Other",
];

function Review() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const submissions = useDemo((s) => s.submissions);
  const gaps = useDemo((s) => s.gaps);
  const decide = useDemo((s) => s.decide);
  const sub = submissions.find((x) => x.id === id);

  const [decision, setDecision] = useState<"Accepted" | "Rejected">();
  const [agree, setAgree] = useState<boolean>();
  const [reason, setReason] = useState<RejectReason | "">("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  if (!sub) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Submission not found</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">It may have been cleared by a demo reset.</p>
        <LinkButton href="/review" variant="outline" className="mt-6">
          Back to queue
        </LinkButton>
      </div>
    );
  }

  const member = memberById(sub.memberId)!;
  const group = groupById(member.providerGroupId)!;
  const gap = gaps.find((g) => g.id === sub.gapId)!;
  const done = sub.clinicianDecision;
  const nextPending = submissions
    .filter((s) => !s.clinicianDecision && s.id !== sub.id)
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))[0];
  const aiSaysMet = sub.aiReview.status === "Met";

  const pickDecision = (d: "Accepted" | "Rejected") => {
    setDecision(d);
    setErrors([]);
    // Pre-answer the agreement question from the AI's call; the reviewer can change it.
    if (sub.aiReview.status !== "Needs Human Review") setAgree(d === "Accepted" ? aiSaysMet : !aiSaysMet);
  };

  const submit = () => {
    const errs: string[] = [];
    if (!decision) errs.push("Choose Accept or Reject.");
    if (agree === undefined) errs.push("Say whether you agree with the AI's assessment.");
    if (decision === "Rejected" && !reason) errs.push("Pick a rejection reason. The provider sees it.");
    if (decision === "Rejected" && reason === "Other" && !comment.trim()) errs.push("Add a comment explaining the rejection.");
    setErrors(errs);
    if (errs.length) return;
    decide({
      submissionId: sub.id,
      decision: decision!,
      reasonCode: decision === "Rejected" ? (reason as RejectReason) : undefined,
      comment: comment.trim(),
      agreeWithAI: agree!,
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/review" className="inline-flex items-center gap-1 hover:text-teal-700">
          <ArrowLeft className="size-3.5" aria-hidden /> Review queue
        </Link>
      </nav>

      {/* Case header */}
      <Card>
        <CardBody className="flex flex-wrap items-start gap-x-8 gap-y-3">
          <div className="min-w-56 flex-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              {sub.measure} review: {fullName(member)}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{MEASURES[sub.measure].name}</p>
          </div>
          <Meta label="Member" value={`${member.memberId} · DOB ${formatDate(member.dob)} · ${ageOn(member.dob)}${member.gender}`} />
          <Meta label="Provider group" value={`${group.name} · ${member.pcp}`} />
          <Meta label="Submitted" value={`${formatDate(sub.submittedAt)} by ${sub.submittedBy}`} />
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Gap · SLA</p>
            <div className="mt-1 flex gap-1.5">
              <GapStatusBadge gap={gap} />
              {!done && <Badge tone={slaBadge(sub.submittedAt).tone}>{slaBadge(sub.submittedAt).label}</Badge>}
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_440px] [&>*]:min-w-0">
        <div className="space-y-6">
          <ChartViewer text={sub.documentText} review={sub.aiReview} name={sub.documentName} />
          <Card>
            <CardHeader>
              <CardTitle>Measure requirements (simplified)</CardTitle>
            </CardHeader>
            <CardBody className="grid gap-4 text-sm sm:grid-cols-2">
              <ul className="list-disc space-y-1 pl-5">
                {MEASURES[sub.measure].requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <ul className="list-disc space-y-1 pl-5 text-slate-600 dark:text-slate-400">
                {MEASURES[sub.measure].notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Decision */}
          {done ? (
            <Card data-tour="decision-done" className={done.decision === "Accepted" ? "border-emerald-300 dark:border-emerald-800" : "border-red-300 dark:border-red-800"}>
              <CardBody className="space-y-3">
                <p className="flex items-center gap-2 font-semibold">
                  {done.decision === "Accepted" ? (
                    <CheckCircle2 className="size-5 text-emerald-600" aria-hidden />
                  ) : (
                    <XCircle className="size-5 text-red-600" aria-hidden />
                  )}
                  {done.decision === "Accepted"
                    ? `Accepted: ${sub.measure} closed for ${MEASUREMENT_YEAR}`
                    : `Rejected: ${sub.measure} stays open for ${MEASUREMENT_YEAR}`}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {done.reviewer} · {formatDate(done.decidedAt)} · {done.agreeWithAI ? "Agreed with AI" : "Overrode AI"}
                </p>
                {(done.reasonCode || done.comment) && (
                  <p className="text-sm">{[done.reasonCode, done.comment].filter(Boolean).join(" · ")}</p>
                )}
                <p className="text-xs text-slate-500">
                  {done.decision === "Accepted"
                    ? "The provider's dashboard now shows this gap as compliant."
                    : "The provider sees the reason and can submit another chart before the gap year ends."}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {nextPending ? (
                    <Button onClick={() => router.push(`/review/${nextPending.id}`)}>
                      Next in queue <ArrowRight className="size-4" aria-hidden />
                    </Button>
                  ) : (
                    <LinkButton href="/review">Back to queue</LinkButton>
                  )}
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card data-tour="decision-card" className="border-teal-300 dark:border-teal-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-teal-700" aria-hidden /> Your decision
                </CardTitle>
                <p className="mt-1 text-xs text-slate-500">
                  The AI is advisory. Only your decision changes the care gap.
                </p>
              </CardHeader>
              <CardBody className="space-y-5">
                <fieldset>
                  <legend className="text-sm font-medium">Outcome</legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Choice active={decision === "Accepted"} tone="green" onClick={() => pickDecision("Accepted")}>
                      <CheckCircle2 className="size-4" aria-hidden /> Accept: close gap
                    </Choice>
                    <Choice active={decision === "Rejected"} tone="red" onClick={() => pickDecision("Rejected")}>
                      <XCircle className="size-4" aria-hidden /> Reject: keep open
                    </Choice>
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                    Do you agree with the AI&apos;s assessment? <AIStatusBadge status={sub.aiReview.status} />
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Choice active={agree === true} onClick={() => setAgree(true)}>
                      Yes, agree
                    </Choice>
                    <Choice active={agree === false} onClick={() => setAgree(false)}>
                      No, override
                    </Choice>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">This feeds the AI&apos;s agreement-rate tracking.</p>
                </fieldset>

                {decision === "Rejected" && (
                  <label className="block text-sm font-medium">
                    Rejection reason
                    <select
                      value={reason}
                      onChange={(e) => setReason(e.target.value as RejectReason)}
                      className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    >
                      <option value="">Select a reason…</option>
                      {REJECT_REASONS.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="block text-sm font-medium">
                  Comment for the provider {decision !== "Rejected" && <span className="font-normal text-slate-500">(optional)</span>}
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    placeholder={decision === "Rejected" ? "What would close this gap?" : "Optional note"}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>

                {errors.length > 0 && (
                  <ul role="alert" className="list-disc space-y-1 rounded-md bg-red-50 py-3 pr-3 pl-8 text-sm text-red-800 dark:bg-red-950 dark:text-red-300">
                    {errors.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                )}

                <Button
                  onClick={submit}
                  size="lg"
                  variant={decision === "Rejected" ? "danger" : decision === "Accepted" ? "success" : "primary"}
                  className="w-full"
                >
                  {decision === "Rejected" ? "Reject chart" : decision === "Accepted" ? "Accept chart and close gap" : "Submit decision"}
                </Button>
              </CardBody>
            </Card>
          )}

          <AIReviewPanel review={sub.aiReview} />
        </div>
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm">{value}</p>
    </div>
  );
}

function Choice({
  active,
  tone,
  onClick,
  children,
}: {
  active: boolean;
  tone?: "green" | "red";
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium transition",
        "border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800",
        active && !tone && "border-teal-700 bg-teal-700 text-white hover:bg-teal-700 dark:border-teal-600 dark:bg-teal-600 dark:hover:bg-teal-600",
        active && tone === "green" && "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-700 dark:hover:bg-emerald-700",
        active && tone === "red" && "border-red-700 bg-red-700 text-white hover:bg-red-700 dark:hover:bg-red-700",
      )}
    >
      {children}
    </button>
  );
}
