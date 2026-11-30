/**
 * Simulated extraction layer.
 *
 * Stands in for the LLM: reads a chart and returns structured findings with
 * evidence as exact quotes from the chart. It is deliberately rule-of-thumb
 * (regex + date parsing) and tuned to the demo's sample charts. The
 * deterministic measure rules in lib/rules/ decide what the findings mean.
 */

export interface Line {
  text: string;
  dates: string[]; // ISO yyyy-mm-dd
}

export interface Finding {
  element: string;
  quote: string;
  date?: string;
  value?: string;
}

const DATE_RE = /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g;

export function toIso(m: string, d: string, y: string) {
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

/** Splits a chart into trimmed, non-empty lines and the dates in each, skipping the DOB. */
export function readLines(text: string): Line[] {
  return text
    .split(/\r?\n/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const scrubbed = t.replace(/DOB:?\s*\d{1,2}\/\d{1,2}\/\d{4}/i, "");
      const dates = [...scrubbed.matchAll(DATE_RE)].map((m) => toIso(m[1], m[2], m[3]));
      return { text: t, dates };
    });
}

/** The document's main date: the first date on a "date of service / collected / resulted / exam date" line. */
export function documentDate(lines: Line[]): string | undefined {
  const labelled = lines.find((l) => l.dates.length && /(date of service|collected|resulted|exam date)/i.test(l.text));
  return labelled?.dates[0] ?? lines.find((l) => l.dates.length)?.dates[0];
}

export const INTENT_RE = /\b(recommend\w*|order\w*|discuss\w*|will follow up|plan(?:ned)? to|referr\w*|scheduled|appointment)\b/i;

export function findLines(lines: Line[], re: RegExp) {
  return lines.filter((l) => re.test(l.text));
}
