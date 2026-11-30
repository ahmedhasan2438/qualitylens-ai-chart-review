import { INTENT_RE, documentDate, findLines, readLines, type Finding } from "@/lib/ai/extract";
import type { AIStatus, RuleCheck } from "@/lib/types";

export interface RuleResult {
  status: AIStatus;
  evidence: Finding[];
  missingElements: string[];
  ruleChecks: RuleCheck[];
  reason: string;
  /** Extraction-layer confidence before rule adjustments. */
  modelConfidence: number;
  examDate?: string;
}

const EGFR_RE = /\beGFR\b[^0-9\n]{0,15}(\d{1,3})/i;
const UACR_RE = /(urine albumin[\s/-]*(?:to[\s-]*)?creatinine ratio|\buACR\b)[^0-9\n]{0,25}(\d{1,4})\s*mg\/g/i;
const KIDNEY_TALK_RE = /(kidney|renal|urine|eGFR|uACR|albumin)/i;

/**
 * KED (simplified): eGFR AND uACR both resulted during the measurement year.
 * An order, recommendation or discussion is not a completed test.
 */
export function evaluateKED(chart: string, year: number): RuleResult {
  const lines = readLines(chart);
  const docDate = documentDate(lines);
  const evidence: Finding[] = [];

  const egfrLine = lines.find((l) => EGFR_RE.test(l.text));
  const uacrLine = lines.find((l) => UACR_RE.test(l.text));
  if (egfrLine) {
    evidence.push({ element: "eGFR", quote: egfrLine.text, value: egfrLine.text.match(EGFR_RE)![1], date: egfrLine.dates[0] ?? docDate });
  }
  if (uacrLine) {
    evidence.push({ element: "uACR", quote: uacrLine.text, value: uacrLine.text.match(UACR_RE)![2], date: uacrLine.dates[0] ?? docDate });
  }

  const intentLines = findLines(lines, INTENT_RE).filter((l) => KIDNEY_TALK_RE.test(l.text) || /testing|lab/i.test(l.text));
  const onlyIntent = !egfrLine && !uacrLine && intentLines.length > 0;
  if (onlyIntent) {
    intentLines.slice(0, 2).forEach((l) => evidence.push({ element: "Intent only (not a result)", quote: l.text, date: docDate }));
  }

  const dates = evidence.filter((e) => e.element === "eGFR" || e.element === "uACR").map((e) => e.date);
  const inYear = dates.length > 0 && dates.every((d) => d?.startsWith(String(year)));

  const ruleChecks: RuleCheck[] = [
    { rule: "eGFR resulted", passed: !!egfrLine, detail: egfrLine ? `eGFR ${evidence[0].value} documented` : "No resulted eGFR found" },
    {
      rule: "uACR resulted",
      passed: !!uacrLine,
      detail: uacrLine ? `uACR ${evidence.find((e) => e.element === "uACR")!.value} mg/g documented` : "No resulted urine albumin-creatinine ratio found",
    },
    {
      rule: `Service date in measurement year ${year}`,
      passed: inYear,
      detail: dates.length ? `Result date(s): ${[...new Set(dates)].join(", ")}` : "No result dates to check",
    },
    {
      rule: "Evidence is a completed test, not an order or recommendation",
      passed: !onlyIntent,
      detail: onlyIntent ? "Documentation shows testing was recommended or discussed only" : "Results are documented with values",
    },
  ];

  const missingElements: string[] = [];
  if (!egfrLine) missingElements.push("Resulted eGFR");
  if (!uacrLine) missingElements.push("Resulted uACR (urine albumin-creatinine ratio)");
  if ((egfrLine || uacrLine) && !inYear) missingElements.push(`Results dated within ${year}`);

  if (onlyIntent) {
    return {
      status: "Needs Human Review",
      evidence,
      missingElements,
      ruleChecks,
      modelConfidence: 0.62,
      reason:
        "Documentation shows kidney testing was recommended or discussed, but gives no evidence the tests were completed. A recommendation does not count as a test.",
    };
  }
  if (egfrLine && uacrLine && inYear) {
    return {
      status: "Met",
      evidence,
      missingElements,
      ruleChecks,
      modelConfidence: 0.94,
      reason: `Both a resulted eGFR and a resulted uACR are documented within measurement year ${year}.`,
    };
  }
  if (egfrLine && uacrLine && !inYear) {
    return {
      status: "Not Met",
      evidence,
      missingElements,
      ruleChecks,
      modelConfidence: 0.9,
      reason: `Both tests are documented, but the results fall outside measurement year ${year}.`,
    };
  }
  return {
    status: "Not Met",
    evidence,
    missingElements,
    ruleChecks,
    modelConfidence: egfrLine || uacrLine ? 0.88 : 0.85,
    reason:
      egfrLine || uacrLine
        ? `Only one of the two required components is documented. KED needs both eGFR and uACR.`
        : "No kidney health evaluation results were found in the documentation.",
  };
}
