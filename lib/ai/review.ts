import { evaluateEED } from "@/lib/rules/eed";
import { evaluateKED, type RuleResult } from "@/lib/rules/ked";
import type { AIReview, MeasureCode } from "@/lib/types";
import { MEASUREMENT_YEAR } from "@/lib/utils";
import { PROMPT_VERSIONS } from "./prompts";

export const SIMULATED_MODEL = "qualitylens-sim-1 (deterministic stand-in for an LLM)";

/** Below this, the result is always routed as Needs Human Review. */
export const CONFIDENCE_FLOOR = 0.7;

export const REVIEW_STAGES = [
  "Reading the submitted chart",
  "Extracting evidence as exact quotes",
  "Checking simplified measure logic",
  "Scoring confidence",
] as const;

export function reviewableMeasure(m: MeasureCode): m is "KED" | "EED" {
  return m === "KED" || m === "EED";
}

/**
 * Two-layer review: (1) extraction finds evidence in the chart, (2) deterministic
 * rules decide what that evidence satisfies. Confidence is then adjusted by the
 * rule outcome; low confidence always goes to human review. The AI never closes
 * a gap. A clinician does.
 */
export function simulatedReview(measure: MeasureCode, chart: string, year = MEASUREMENT_YEAR): AIReview {
  if (!reviewableMeasure(measure)) throw new Error(`AI review is not configured for ${measure}`);
  const started = performance.now();
  const r: RuleResult = measure === "KED" ? evaluateKED(chart, year) : evaluateEED(chart, year);

  const failed = r.ruleChecks.filter((c) => !c.passed).length;
  let confidence = r.status === "Met" ? r.modelConfidence - failed * 0.1 : r.modelConfidence;
  confidence = Math.max(0.05, Math.min(0.99, Number(confidence.toFixed(2))));

  let status = r.status;
  let reason = r.reason;
  if (status === "Met" && confidence < CONFIDENCE_FLOOR) {
    status = "Needs Human Review";
    reason = `${reason} Confidence fell below ${CONFIDENCE_FLOOR * 100}% after rule checks, so it is routed for human review.`;
  }

  return {
    measure,
    status,
    evidence: r.evidence.map(({ quote, element, date }) => ({ quote, element, date })),
    missingElements: r.missingElements,
    confidence,
    reason,
    ruleChecks: r.ruleChecks,
    engine: "simulated",
    modelVersion: SIMULATED_MODEL,
    promptVersion: PROMPT_VERSIONS[measure],
    latencyMs: Math.round(performance.now() - started),
    examDate: r.examDate,
  };
}
