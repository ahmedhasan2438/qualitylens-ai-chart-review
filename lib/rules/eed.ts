import { documentDate, readLines, type Finding } from "@/lib/ai/extract";
import type { RuleCheck } from "@/lib/types";
import type { RuleResult } from "./ked";

const EXAM_RE = /(dilated (?:retinal|eye|fundus) exam\w*|retinal (?:exam\w*|evaluation|photograph\w*|imaging)|fundus (?:exam\w*|photo\w*))/i;
const PERFORMED_RE = /\b(completed|performed|obtained|reviewed|findings?|impression|no evidence of|retinopathy)\b/i;
const EYE_PRO_RE = /(ophthalmolog\w*|optometr\w*|,\s*OD\b|\bO\.D\.)/i;
const REFERRAL_RE = /\b(referr\w*|scheduled|appointment)\b/i;
const VISION_SCREEN_RE = /(snellen|vision screening|visual acuity)/i;

/**
 * EED (simplified): a retinal or dilated eye exam, performed (not just referred
 * or scheduled) by an eye care professional, during the measurement year.
 */
export function evaluateEED(chart: string, year: number): RuleResult {
  const lines = readLines(chart);
  const docDate = documentDate(lines);
  const evidence: Finding[] = [];

  const examLines = lines.filter((l) => EXAM_RE.test(l.text) && !REFERRAL_RE.test(l.text));
  const performedLines = lines.filter((l) => PERFORMED_RE.test(l.text) && (EXAM_RE.test(l.text) || /retinopathy|macula|images?/i.test(l.text)));
  const proLine = lines.find((l) => EYE_PRO_RE.test(l.text) && !REFERRAL_RE.test(l.text));
  const referralLines = lines.filter((l) => REFERRAL_RE.test(l.text));
  const screenLines = lines.filter((l) => VISION_SCREEN_RE.test(l.text));

  // Dates attached to the exam itself (exam date, images captured, date of service).
  const examDates = [
    ...new Set(
      lines.filter((l) => /(exam date|date of service|captured|exam\w* on)/i.test(l.text)).flatMap((l) => l.dates),
    ),
  ];
  const examDate = examDates[0] ?? docDate;
  const contradictory = new Set(examDates.map((d) => d.slice(0, 4))).size > 1;

  const performed = examLines.length > 0 && performedLines.length > 0;
  for (const l of [...new Set([...examLines, ...performedLines])]) {
    evidence.push({ element: "Retinal exam", quote: l.text, date: l.dates[0] ?? examDate });
  }
  if (proLine) evidence.push({ element: "Eye care professional", quote: proLine.text });
  if (!performed) {
    referralLines.forEach((l) => evidence.push({ element: "Referral / appointment only", quote: l.text, date: l.dates[0] }));
    screenLines.forEach((l) => evidence.push({ element: "General vision screening", quote: l.text, date: docDate }));
  }
  if (contradictory) {
    lines
      .filter((l) => l.dates.length && /(exam date|captured)/i.test(l.text))
      .forEach((l) => evidence.push({ element: "Conflicting date", quote: l.text, date: l.dates[0] }));
  }

  const inYear = !!examDate && examDate.startsWith(String(year)) && !contradictory;

  const ruleChecks: RuleCheck[] = [
    {
      rule: "Retinal or dilated eye exam documented",
      passed: examLines.length > 0,
      detail: examLines.length ? "Qualifying exam type found" : screenLines.length ? "Only a general vision screening found" : "No retinal exam found",
    },
    {
      rule: "Exam performed, not only referred or scheduled",
      passed: performed,
      detail: performed ? "Results or findings documented" : referralLines.length ? "Referral/appointment only" : "No exam results documented",
    },
    {
      rule: "Performed by an eye care professional",
      passed: !!proLine,
      detail: proLine ? "Ophthalmologist or optometrist documented" : "No eye care professional identified",
    },
    {
      rule: `Exam date in measurement year ${year}`,
      passed: inYear,
      detail: contradictory
        ? `Conflicting dates: ${examDates.join(" vs ")}`
        : examDate
          ? `Exam date ${examDate}`
          : "No exam date found",
    },
  ];

  const missingElements: string[] = [];
  if (!performed) missingElements.push("Completed retinal or dilated eye exam");
  if (!proLine) missingElements.push("Eye care professional (optometrist/ophthalmologist)");
  if (performed && !inYear) missingElements.push(`Unambiguous exam date within ${year}`);

  const base = { evidence, missingElements, ruleChecks, examDate };

  if (performed && contradictory) {
    return {
      ...base,
      status: "Needs Human Review",
      modelConfidence: 0.58,
      reason: "A retinal exam is documented, but the note gives conflicting dates for it. A clinician should confirm when the exam happened.",
    };
  }
  if (performed && proLine && inYear) {
    return {
      ...base,
      status: "Met",
      modelConfidence: 0.96,
      reason: `A completed retinal exam by an eye care professional is documented within measurement year ${year}.`,
    };
  }
  if (performed) {
    return {
      ...base,
      status: "Needs Human Review",
      modelConfidence: 0.66,
      reason: "A retinal exam is documented, but the provider type or exam date could not be confirmed.",
    };
  }
  if (screenLines.length) {
    return {
      ...base,
      status: "Needs Human Review",
      modelConfidence: 0.55,
      reason: "Only a general vision screening is documented. That is not a qualifying retinal exam, so a clinician should confirm whether a retinal exam was done.",
    };
  }
  return {
    ...base,
    status: "Not Met",
    modelConfidence: 0.9,
    reason: referralLines.length
      ? "The patient was referred and an appointment was scheduled, but there is no evidence the eye exam was performed. A referral does not count."
      : "No diabetic eye exam was found in the documentation.",
  };
}
