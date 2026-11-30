import { AIStatusBadge } from "@/components/qualitylens/ai-review-panel";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MEASURES } from "@/lib/measures";
import { SAMPLE_CHARTS, fillSample, sampleFileBase } from "@/lib/sample-charts";
import { fullName, groupById, memberById } from "@/lib/seed";
import { formatDate } from "@/lib/utils";
import { Download, FileText } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sample charts · QualityLens" };

export default function SamplesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sample charts</h1>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          Eight synthetic charts, one per test scenario. Each is written for a fictional ABC Health Care member with an open gap.
          Download a PDF, sign in as the provider, open that member&apos;s gap, and upload it on the Manage page. The demo reads
          the PDF text and runs the AI review on it.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          All patients, clinicians, clinics and record numbers are fictional. Each file is marked as a synthetic sample.
        </p>
      </div>

      {(["KED", "EED"] as const).map((measure) => (
        <section key={measure} aria-labelledby={`h-${measure}`} className="space-y-3">
          <h2 id={`h-${measure}`} className="text-lg font-semibold">
            {measure}: {MEASURES[measure].name}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {SAMPLE_CHARTS.filter((s) => s.measure === measure).map((s) => {
              const m = memberById(s.suggestedMemberId)!;
              const base = `/sample-charts/${sampleFileBase(s)}`;
              return (
                <Card key={s.id} className="flex flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="flex items-center gap-2 font-semibold">
                      <FileText className="size-4 text-slate-500" aria-hidden />
                      {s.id} · {s.title}
                    </h3>
                    <AIStatusBadge status={s.expected} />
                  </div>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{s.scenario}</p>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                    <dt className="text-slate-500">Written for</dt>
                    <dd>
                      {fullName(m)} · {m.memberId} · {groupById(m.providerGroupId)!.name}
                    </dd>
                    <dt className="text-slate-500">Service date</dt>
                    <dd>{formatDate(s.serviceDate)}</dd>
                    <dt className="text-slate-500">Expected AI result</dt>
                    <dd>{s.expected}</dd>
                  </dl>
                  <details className="mt-3 text-xs">
                    <summary className="cursor-pointer text-teal-700 hover:underline dark:text-teal-400">Preview chart text</summary>
                    <pre className="mt-2 max-h-72 overflow-auto rounded-md bg-slate-50 p-3 font-mono leading-relaxed whitespace-pre-wrap dark:bg-slate-800/60">
                      {fillSample(s, fullName(m), formatDate(m.dob), m.memberId)}
                    </pre>
                  </details>
                  <div className="mt-auto flex gap-2 pt-4">
                    <a
                      href={`${base}.pdf`}
                      download
                      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
                    >
                      <Download className="size-4" aria-hidden /> PDF
                    </a>
                    <a
                      href={`${base}.txt`}
                      download
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 px-3 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <Download className="size-4" aria-hidden /> TXT
                    </a>
                    <Badge className="ml-auto self-center">{m.firstName}&apos;s open {s.measure} gap</Badge>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
