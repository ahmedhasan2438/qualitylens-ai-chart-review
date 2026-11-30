import type { Role } from "./types";

export type Lane = "data" | "provider" | "review";

export interface Stage {
  n: number;
  key: string;
  title: string;
  lane: Lane;
  summary: string;
  what: string[];
  systems: string[];
  why: string;
  /** Where to see this stage in the prototype. */
  live?: { label: string; role: Role; href: string };
}

export const LANES: Record<Lane, string> = {
  data: "Data platform",
  provider: "Gap generation and provider app",
  review: "AI and clinical review",
};

export const STAGES: Stage[] = [
  {
    n: 1,
    key: "sources",
    title: "Clinical and member sources",
    lane: "data",
    summary: "EHR/EMR, claims, labs, pharmacy, eligibility",
    what: [
      "Provider EHR/EMR systems produce encounter notes, problem lists, and lab results.",
      "Payer systems contribute claims, pharmacy fills, and member eligibility and enrollment.",
      "Member demographics and provider attribution (which provider group a member belongs to) come from enrollment data.",
    ],
    systems: ["EHR/EMR (e.g., Epic, Cerner, athenahealth)", "Claims and encounters", "Lab vendors", "Eligibility and enrollment"],
    why: "Gaps can only close on data the platform can see. Most open gaps are really missing-data problems, not missing-care problems.",
  },
  {
    n: 2,
    key: "integrations",
    title: "Integrations",
    lane: "data",
    summary: "HL7 v2, FHIR, C-CDA, flat files, APIs",
    what: [
      "Feeds land through standard and custom channels on different schedules.",
      "Records are normalized, de-duplicated, and matched to the right member (identity resolution).",
    ],
    systems: ["HL7 v2 ADT/ORU", "FHIR APIs", "CCD/C-CDA documents", "SFTP flat files"],
    why: "Every channel has its own latency and quality issues. Integration health directly limits how accurate the gap list is.",
  },
  {
    n: 3,
    key: "warehouse",
    title: "Prospective Quality Data Warehouse",
    lane: "data",
    summary: "Unified clinical and member data per measurement year",
    what: [
      "Clinical events and member data are joined into a single longitudinal record per member.",
      "Outcomes from chart review flow back in, so closed gaps stay closed in later runs.",
    ],
    systems: ["Central quality data warehouse", "Member and provider master data"],
    why: "Prospective means working the gap during the year, while there's still time to close it, instead of reporting it after the year ends.",
  },
  {
    n: 4,
    key: "analytics",
    title: "Analytics engine",
    lane: "provider",
    summary: "Runs HEDIS measure logic and generates care gaps",
    what: [
      "Applies HEDIS measure logic to each eligible member: denominators, exclusions, and numerator evidence.",
      "Creates a care gap for each member and measure with no qualifying evidence, such as KED or EED.",
      "Re-runs on a schedule as new data arrives.",
    ],
    systems: ["Measure logic engine", "Gap generation jobs"],
    why: "The engine is deterministic, so it can only use structured data. Evidence buried in a PDF or free-text note is invisible to it, and that's the opening for AI chart review.",
  },
  {
    n: 5,
    key: "dashboard",
    title: "Quality Dashboard",
    lane: "provider",
    summary: "Gaps surfaced to each provider group, by member",
    what: [
      "Each provider group sees only its attributed members, for example ABC Health Care's John Doe and Jane Doe.",
      "Gaps are shown per member as Compliant or Non-compliant, with group-level compliance by measure.",
    ],
    systems: ["Provider-facing SaaS application"],
    why: "Scoping by provider group keeps the worklist actionable and limits PHI exposure to the members a group is responsible for.",
    live: { label: "Open the Quality Dashboard", role: "provider", href: "/dashboard" },
  },
  {
    n: 6,
    key: "submit",
    title: "Provider submits chart",
    lane: "provider",
    summary: "Manage an open KED/EED gap and attach documentation",
    what: [
      "The provider opens an open, non-compliant, manageable gap and clicks Manage.",
      "They attach the chart (PDF or text), confirm the date of service, attest, and submit.",
    ],
    systems: ["Chart upload", "Document text extraction"],
    why: "Showing what counts (and what doesn't, like referrals or orders) before upload reduces bad submissions at the source.",
    live: { label: "Open John Doe's gaps", role: "provider", href: "/members/m-john" },
  },
  {
    n: 7,
    key: "ai",
    title: "AI chart review",
    lane: "review",
    summary: "LLM extracts evidence, rules validate, confidence scored",
    what: [
      "An LLM reads the chart and extracts evidence as exact quotes, returning structured JSON.",
      "Deterministic measure rules check the evidence: required elements, dates in the measurement year, performed vs. ordered, provider type.",
      "Confidence is adjusted by the rule results. Anything below the floor is routed as Needs Human Review.",
    ],
    systems: ["LLM (production: Azure OpenAI)", "Rules layer", "Prompt and model versioning"],
    why: "The LLM handles language and the rules handle compliance logic. Splitting them makes results explainable and auditable.",
    live: { label: "See an AI review", role: "clinician", href: "/review/sub-seed-2" },
  },
  {
    n: 8,
    key: "clinician",
    title: "Clinician review",
    lane: "review",
    summary: "Clinical team accepts or rejects. AI is advisory",
    what: [
      "Charts arrive in a queue with the AI result, highlighted evidence, and a turnaround target.",
      "The clinician accepts or rejects, records whether they agreed with the AI, and gives a reason on rejection.",
    ],
    systems: ["Clinical review queue", "Decision and audit log"],
    why: "Pre-extracted, highlighted evidence is what shortens review time. Agreement and override data is the feedback loop for improving prompts.",
    live: { label: "Open the review queue", role: "clinician", href: "/review" },
  },
  {
    n: 9,
    key: "outcome",
    title: "Gap closed or stays open",
    lane: "review",
    summary: "Result written back for the gap year",
    what: [
      "Accepted: the gap closes as compliant for the measurement year.",
      "Rejected: the gap stays open with the reason shown to the provider, who can resubmit before year end.",
      "The outcome flows back to the warehouse, so analytics and reporting reflect it.",
    ],
    systems: ["Gap status service", "Warehouse write-back"],
    why: "Closing the loop is what moves the provider group's quality scores, and everything upstream exists to get here.",
    live: { label: "See results on the dashboard", role: "provider", href: "/dashboard" },
  },
];
