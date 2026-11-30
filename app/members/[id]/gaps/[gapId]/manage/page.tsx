"use client";

import { AIStatusBadge } from "@/components/qualitylens/ai-review-panel";
import { RoleGuard } from "@/components/qualitylens/role-guard";
import { Button, LinkButton } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { documentDate, readLines } from "@/lib/ai/extract";
import { REVIEW_STAGES, simulatedReview } from "@/lib/ai/review";
import { pdfFileToText } from "@/lib/pdf-text";
import { MEASURES } from "@/lib/measures";
import { SAMPLE_CHARTS, fillSample, type SampleChart } from "@/lib/sample-charts";
import { canSeeMember } from "@/lib/selectors";
import { fullName, groupById, memberById } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import { MEASUREMENT_YEAR, cn, daysLeftInGapYear, formatDate } from "@/lib/utils";
import { ArrowLeft, Check, ExternalLink, FileText, Loader2, Sparkles, Upload } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function ManageGapPage() {
  return (
    <RoleGuard allow={["provider"]}>
      <ManageGap />
    </RoleGuard>
  );
}

const field =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950";

function ManageGap() {
  const { id, gapId } = useParams<{ id: string; gapId: string }>();
  const router = useRouter();
  const user = useDemo((s) => s.user);
  const gap = useDemo((s) => s.gaps.find((g) => g.id === gapId));
  const submitChart = useDemo((s) => s.submitChart);
  const member = memberById(id);

  const [sampleId, setSampleId] = useState<string>();
  const [documentText, setDocumentText] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [serviceDate, setServiceDate] = useState("");
  const [attested, setAttested] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [stage, setStage] = useState(-1);
  const [reading, setReading] = useState(false);

  if (!member || !gap || gap.memberId !== member.id || !canSeeMember(user, member)) {
    return <NotAvailable memberId={id} message="This care gap was not found for a member you have access to." />;
  }
  if (!gap.manageable && stage < 0) {
    return (
      <NotAvailable
        memberId={id}
        message={
          gap.status === "Pending Review"
            ? "A chart for this gap is already with the clinical review team."
            : "This gap is not open for chart submission."
        }
      />
    );
  }

  const info = MEASURES[gap.measure];
  const group = groupById(member.providerGroupId)!;
  const samples = SAMPLE_CHARTS.filter((s) => s.measure === gap.measure).sort(
    (a, b) => Number(b.suggestedMemberId === member.id) - Number(a.suggestedMemberId === member.id),
  );
  const dob = formatDate(member.dob);

  const pickSample = (s: SampleChart) => {
    setSampleId(s.id);
    setDocumentText(fillSample(s, fullName(member), dob, member.memberId));
    setDocumentName(s.documentName);
    setServiceDate(s.serviceDate);
    setErrors([]);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setErrors([]);
    setDocumentName(file.name);
    setSampleId(SAMPLE_CHARTS.find((s) => file.name.startsWith(`${s.id}-`))?.id);
    let text = "";
    try {
      setReading(true);
      if (/\.pdf$/i.test(file.name) || file.type === "application/pdf") text = await pdfFileToText(file);
      else if (/\.(txt|md)$/i.test(file.name) || file.type.startsWith("text/")) text = await file.text();
      else throw new Error("unsupported");
    } catch {
      setErrors([`Couldn't read text from ${file.name}. Upload a text-based PDF or .txt file, or paste the chart text.`]);
    } finally {
      setReading(false);
    }
    setDocumentText(text);
    // Pre-fill the date of service from the document when we can find it.
    const found = text && documentDate(readLines(text));
    if (found) setServiceDate(found);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: string[] = [];
    if (documentText.trim().length < 20) errs.push("Add the chart text (pick a sample, upload a .txt file, or paste it).");
    if (!documentName.trim()) errs.push("Give the document a name.");
    if (!serviceDate) errs.push("Enter the date of service.");
    if (!attested) errs.push("Confirm the attestation.");
    setErrors(errs);
    if (errs.length) return;

    // Staged progress so the visitor sees the two-layer pipeline run.
    for (let i = 0; i < REVIEW_STAGES.length; i++) {
      setStage(i);
      await new Promise((r) => setTimeout(r, 550));
    }
    const aiReview = simulatedReview(gap.measure, documentText);
    const subId = submitChart({ gapId: gap.id, documentName: documentName.trim(), documentText, serviceDate, sampleId, aiReview });
    router.push(`/submissions/${subId}`);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard" className="hover:text-teal-700">
          {group.name}
        </Link>
        <span aria-hidden>/</span>
        <Link href={`/members/${member.id}`} className="inline-flex items-center gap-1 hover:text-teal-700">
          <ArrowLeft className="size-3.5" aria-hidden /> {fullName(member)}
        </Link>
        <span aria-hidden>/</span>
        <span className="text-slate-900 dark:text-slate-100">Manage {gap.measure} gap</span>
      </nav>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Submit a chart to close {gap.measure} for {fullName(member)}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {info.name} · Member ID {member.memberId} · DOB {dob} · {daysLeftInGapYear()} days left in the {MEASUREMENT_YEAR} gap year
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* What the measure needs */}
        <Card className="self-start" data-tour="requirements">
          <CardHeader>
            <CardTitle>What closes this gap</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4 text-sm">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Eligible population</p>
              <p className="mt-1">{info.eligibility}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Required evidence</p>
              <ul className="mt-1 space-y-1.5">
                {info.requirements.map((r) => (
                  <li key={r} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-teal-700" aria-hidden /> {r}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Does not count</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">
                {info.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-slate-500">
              Simplified for demonstration.{" "}
              <a href={info.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-teal-700 hover:underline">
                NCQA measure page <ExternalLink className="size-3" aria-hidden />
                <span className="sr-only">(opens in new tab)</span>
              </a>
            </p>
          </CardBody>
        </Card>

        <form onSubmit={onSubmit} noValidate className="space-y-6">
          {/* Sample picker */}
          <Card>
            <CardHeader>
              <CardTitle>1. Choose a chart</CardTitle>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Pick a sample chart to see how the AI handles each case, or upload one of the{" "}
                <Link href="/samples" target="_blank" className="text-teal-700 underline-offset-2 hover:underline">
                  downloadable sample PDFs
                </Link>{" "}
                below.
              </p>
            </CardHeader>
            <CardBody className="grid gap-3 sm:grid-cols-2">
              {samples.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  data-tour={`sample-${s.id}`}
                  onClick={() => pickSample(s)}
                  aria-pressed={sampleId === s.id}
                  className={cn(
                    "rounded-lg border p-3 text-left transition hover:border-teal-600",
                    sampleId === s.id
                      ? "border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:bg-teal-950"
                      : "border-slate-200 dark:border-slate-700",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                      <FileText className="size-4 text-slate-500" aria-hidden />
                      {s.id} · {s.title}
                    </span>
                    {s.suggestedMemberId === member.id && (
                      <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-teal-800 dark:bg-teal-900 dark:text-teal-200">
                        Written for {member.firstName}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{s.scenario}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                    Expected: <AIStatusBadge status={s.expected} />
                  </p>
                </button>
              ))}
            </CardBody>
          </Card>

          {/* Document */}
          <Card>
            <CardHeader>
              <CardTitle>2. Chart document</CardTitle>
            </CardHeader>
            <CardBody className="space-y-4">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-5 text-sm text-slate-600 hover:border-teal-600 dark:border-slate-700 dark:text-slate-400">
                <Upload className="size-4" aria-hidden />
                <span>
                  {reading ? "Reading document…" : "Upload a chart"}{" "}
                  <span className="text-slate-400">(text-based PDF or .txt)</span>
                </span>
                <input type="file" accept=".txt,.md,.pdf,text/plain,application/pdf" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
              <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
                <label className="block text-sm font-medium">
                  Document name
                  <input value={documentName} onChange={(e) => setDocumentName(e.target.value)} className={cn(field, "h-10")} placeholder="office-visit.pdf" />
                </label>
                <label className="block text-sm font-medium">
                  Date of service
                  <input type="date" value={serviceDate} onChange={(e) => setServiceDate(e.target.value)} className={cn(field, "h-10")} />
                </label>
              </div>
              <label className="block text-sm font-medium">
                Chart text
                <textarea
                  value={documentText}
                  onChange={(e) => {
                    setDocumentText(e.target.value);
                    setSampleId(undefined);
                  }}
                  rows={12}
                  placeholder="Paste the clinical note here…"
                  className={cn(field, "py-2 font-mono text-xs leading-relaxed")}
                />
              </label>
            </CardBody>
          </Card>

          {/* Attest + submit */}
          <Card data-tour="submit-card">
            <CardBody className="space-y-4">
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" checked={attested} onChange={(e) => setAttested(e.target.checked)} className="mt-0.5 size-4 accent-teal-700" />
                <span>
                  I attest this documentation belongs to {fullName(member)} (DOB {dob}) and is accurate. I understand the AI
                  review is advisory and a clinician makes the final decision.
                </span>
              </label>
              {errors.length > 0 && (
                <ul role="alert" className="list-disc space-y-1 rounded-md bg-red-50 py-3 pr-3 pl-8 text-sm text-red-800 dark:bg-red-950 dark:text-red-300">
                  {errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap items-center justify-end gap-3">
                <LinkButton href={`/members/${member.id}`} variant="ghost">
                  Cancel
                </LinkButton>
                <Button type="submit" size="lg" disabled={stage >= 0}>
                  <Sparkles className="size-4" aria-hidden /> Submit for AI review
                </Button>
              </div>
            </CardBody>
          </Card>
        </form>
      </div>

      {stage >= 0 && <ReviewProgress stage={stage} measure={gap.measure} />}
    </div>
  );
}

function ReviewProgress({ stage, measure }: { stage: number; measure: string }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="progress-title">
      <Card className="w-full max-w-md">
        <CardBody className="space-y-4 py-6">
          <h2 id="progress-title" className="flex items-center gap-2 font-semibold">
            <Sparkles className="size-5 text-teal-700" aria-hidden /> AI chart review: {measure}
          </h2>
          <ol className="space-y-3" aria-live="polite">
            {REVIEW_STAGES.map((label, i) => (
              <li key={label} className={cn("flex items-center gap-3 text-sm", i > stage && "text-slate-400")}>
                {i < stage ? (
                  <Check className="size-4 text-emerald-600" aria-hidden />
                ) : i === stage ? (
                  <Loader2 className="size-4 animate-spin text-teal-700" aria-hidden />
                ) : (
                  <span className="size-4 rounded-full border border-slate-300" aria-hidden />
                )}
                {label}
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>
    </div>
  );
}

function NotAvailable({ memberId, message }: { memberId: string; message: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">Can&apos;t manage this gap</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">{message}</p>
      <LinkButton href={`/members/${memberId}`} variant="outline" className="mt-6">
        Back to member
      </LinkButton>
    </div>
  );
}
