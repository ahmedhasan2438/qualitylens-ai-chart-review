import { AIStatusBadge } from "@/components/qualitylens/ai-review-panel";
import { ProcessFlow } from "@/components/qualitylens/process-flow";
import { StartTourButton } from "@/components/qualitylens/tour";
import { PromptTabs } from "@/components/qualitylens/prompt-tabs";
import { LinkButton } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { CONFIDENCE_FLOOR, simulatedReview } from "@/lib/ai/review";
import { SAMPLE_CHARTS, fillSample } from "@/lib/sample-charts";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  FileSearch,
  FileText,
  Gauge,
  History,
  Lock,
  Quote,
  Scale,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "How it works · QualityLens" };

const LAYERS = [
  {
    icon: FileSearch,
    title: "1. LLM extraction",
    body: "Reads the chart and returns structured JSON. Every evidence item is an exact quote, so a reviewer can find it in the document.",
  },
  {
    icon: Scale,
    title: "2. Measure rules",
    body: "Deterministic checks on that evidence: both components present, dates in the measurement year, performed vs. ordered, qualifying provider.",
  },
  {
    icon: Gauge,
    title: "3. Confidence and routing",
    body: `Confidence drops when a rule fails. Below ${CONFIDENCE_FLOOR * 100}%, or when evidence conflicts, the case is flagged Needs Human Review.`,
  },
  {
    icon: UserCheck,
    title: "4. Clinician decides",
    body: "The clinician accepts or rejects, and records whether they agreed with the AI. Only this step changes the gap.",
  },
];

const GUARDRAILS = [
  { icon: ShieldCheck, title: "AI never closes a gap", body: "AI output is advisory. Gap status changes only on a clinician decision." },
  { icon: Quote, title: "Exact-quote evidence", body: "No quote, no evidence. The model can't paraphrase or infer values, and every quote is highlighted in the source chart." },
  { icon: ClipboardList, title: "Ordered is not done", body: "Prompts and rules both treat referrals, orders, and recommendations as not meeting the measure." },
  { icon: Gauge, title: "Confidence floor", body: `Low confidence (< ${CONFIDENCE_FLOOR * 100}%) or contradictory dates always route to human review, even when the model says Met.` },
  { icon: History, title: "Audit trail and versioning", body: "Every submission, AI result, and decision is logged with model and prompt versions, so results can be reproduced." },
  { icon: BadgeCheck, title: "Agreement tracking", body: "Reviewer agree/override data measures AI quality per measure and feeds prompt improvements." },
  { icon: Lock, title: "PHI boundaries", body: "Providers see only their attributed members. In production, the LLM runs on a private, compliant endpoint with no training on PHI." },
];

export default function HowItWorksPage() {
  const k3 = SAMPLE_CHARTS.find((s) => s.id === "K3")!;
  const example = simulatedReview("KED", fillSample(k3, "Patricia Hall", "02/14/1963", "QL100702"), 2026);
  const exampleJson = JSON.stringify(
    {
      measure: example.measure,
      status: example.status,
      evidence: example.evidence.map(({ quote, element }) => ({ quote, element })),
      missing_elements: example.missingElements,
      confidence: example.confidence,
      reason: example.reason,
    },
    null,
    2,
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-16 px-4 py-10">
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-teal-700 dark:text-teal-400">End-to-end process</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">From EHR data to a closed care gap</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Member, claims and clinical data feed a HEDIS analytics engine, which flags a care gap when an eligible member has no qualifying evidence.
          Provider groups work those gaps, and AI-assisted chart review gets each submitted chart to a clinician&apos;s decision
          faster. Click any step, or play the flow.
        </p>
      </header>

      <ProcessFlow />

      {/* AI architecture */}
      <section aria-labelledby="ai-h" className="space-y-6">
        <div className="max-w-3xl">
          <h2 id="ai-h" className="text-2xl font-semibold tracking-tight">Inside the AI review: extraction plus rules</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            The model handles natural language, like recognizing that &ldquo;recommended urine testing&rdquo; is not a result. The
            compliance logic stays deterministic. That split keeps results explainable, testable, and auditable.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-[auto_1fr_1fr_1fr_1fr] md:items-stretch">
          <Card className="flex items-center gap-2 px-4 py-3 md:flex-col md:justify-center md:text-center">
            <FileText className="size-6 text-slate-500" aria-hidden />
            <span className="text-sm font-medium">Submitted chart</span>
            <span className="text-xs text-slate-500">PDF or text</span>
          </Card>
          {LAYERS.map(({ icon: Icon, title, body }, i) => (
            <Card key={title} className={i === 3 ? "border-teal-300 dark:border-teal-800" : undefined}>
              <CardBody>
                <Icon className="size-5 text-teal-700 dark:text-teal-400" aria-hidden />
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{body}</p>
              </CardBody>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
          <div>
            <h3 className="font-semibold">Representative prompts</h3>
            <p className="mt-1 mb-3 text-sm text-slate-500">
              Illustrative prompt designs showing the structure, not the production prompts.
            </p>
            <PromptTabs />
          </div>
          <div>
            <h3 className="font-semibold">Example output: KED, testing only recommended</h3>
            <p className="mt-1 mb-3 flex items-center gap-2 text-sm text-slate-500">
              Sample K3 run through this prototype&apos;s reviewer → <AIStatusBadge status={example.status} />
            </p>
            <pre className="max-h-96 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-slate-100 dark:border-slate-800">
              {exampleJson}
            </pre>
          </div>
        </div>
      </section>

      {/* Guardrails */}
      <section aria-labelledby="guard-h" className="space-y-6">
        <h2 id="guard-h" className="text-2xl font-semibold tracking-tight">Human-in-the-loop guardrails</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GUARDRAILS.map(({ icon: Icon, title, body }) => (
            <Card key={title}>
              <CardBody>
                <Icon className="size-5 text-teal-700 dark:text-teal-400" aria-hidden />
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{body}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* Scenarios */}
      <section aria-labelledby="sc-h" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="sc-h" className="text-2xl font-semibold tracking-tight">Test scenarios</h2>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              Eight synthetic charts covering the clear passes and the hard cases an LLM has to get right.
            </p>
          </div>
          <LinkButton href="/samples" variant="outline">
            Download the sample charts <ArrowRight className="size-4" aria-hidden />
          </LinkButton>
        </div>
        <Card className="relative overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/50">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-medium">Chart</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Scenario</th>
                <th scope="col" className="px-5 py-2.5 font-medium">Expected AI result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {SAMPLE_CHARTS.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-2.5 font-medium whitespace-nowrap">
                    {s.id} · {s.measure}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{s.scenario}</td>
                  <td className="px-5 py-2.5">
                    <AIStatusBadge status={s.expected} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>

      {/* Product notes */}
      <section aria-labelledby="pm-h" className="grid gap-6 lg:grid-cols-2">
        <Card className="border-teal-300 dark:border-teal-800">
          <CardBody className="space-y-3">
            <h2 id="pm-h" className="text-xl font-semibold">Outcome of the production product</h2>
            <p className="text-4xl font-semibold text-teal-700 dark:text-teal-400">~15%</p>
            <p className="text-slate-700 dark:text-slate-300">
              reduction in downstream clinician chart approval cycle time, starting with KED and EED. Reviewers start from
              pre-extracted, highlighted evidence instead of reading every chart cold.
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-3">
            <h2 className="text-xl font-semibold">What this prototype simplifies</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
              <li>A deterministic, simulated reviewer stands in for the LLM, so the demo runs with no API key or PHI.</li>
              <li>HEDIS logic is simplified: no exclusions, lookback periods, or full NCQA value sets.</li>
              <li>Data integrations and the analytics engine are illustrated, not built. Gaps are seeded.</li>
              <li>Sign-in and roles are demo personas. All people and organizations are fictional.</li>
            </ul>
          </CardBody>
        </Card>
      </section>

      <div className="flex flex-wrap justify-center gap-3 pb-4">
        <StartTourButton />
        <LinkButton href="/login" size="lg" variant="outline">
          Explore on your own <ArrowRight className="size-4" aria-hidden />
        </LinkButton>
        <LinkButton href="/samples" size="lg" variant="ghost">
          Sample charts
        </LinkButton>
        <LinkButton href="/value-based-care" size="lg" variant="ghost">
          Why care gaps matter
        </LinkButton>
      </div>
    </div>
  );
}
