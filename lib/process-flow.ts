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
  data: "Data and HEDIS measure logic",
  provider: "Open gaps and the provider app",
  review: "AI and clinical review",
};

export const STAGES: Stage[] = [
  {
    n: 1,
    key: "sources",
    title: "Member and clinical data",
    lane: "data",
    summary: "Enrollment, claims, pharmacy, labs, EHR, HIE",
    what: [
      "Enrollment gives each member's age, sex, product line, continuous coverage and the provider group they're attributed to.",
      "Claims and encounters, pharmacy fills and lab results show which services happened.",
      "EHR feeds, registries and health information exchanges add clinical detail that claims don't carry.",
    ],
    systems: ["Enrollment and eligibility", "Claims and encounters", "Pharmacy", "Lab results", "EHR feeds, registries, HIE"],
    why: "HEDIS is reported from administrative data, hybrid review (administrative data plus sampled charts) or ECDS, which adds EHR, HIE, registry and lab data. Every source the engine can't see leaves gaps that are open only on paper.",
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
    why: "A completed service can look missing until its record arrives and matches the member. Integration speed and matching quality set how many gaps are real.",
  },
  {
    n: 3,
    key: "analytics",
    title: "HEDIS analytics engine",
    lane: "data",
    summary: "Eligible, not excluded, no qualifying evidence",
    what: [
      "Finds the eligible population: age, sex, product line, continuous enrollment and clinical criteria. For KED, members 18 to 85 with diabetes.",
      "Removes members with an approved exclusion, such as hospice or a measure-specific diagnosis or procedure.",
      "Searches claims, pharmacy, labs, EHR feeds and accepted supplemental data for a qualifying event inside the measurement period. If it finds one, the gap closes.",
    ],
    systems: ["HEDIS measure logic", "Eligibility and exclusion rules", "Numerator evidence search"],
    why: "Eligible member + not excluded + no qualifying evidence = an open care gap. The engine reads structured data only, so a result written in a PDF visit note is invisible to it. That's the opening for chart review.",
  },
  {
    n: 4,
    key: "flag",
    title: "Open gap flagged",
    lane: "provider",
    summary: "Ranked by due date, risk and attribution",
    what: [
      "Each member still eligible, not excluded and without evidence gets an open gap for that measure and year.",
      "Gaps are ranked by due date, risk, member engagement, provider attribution and how likely they are to close.",
      "The gap goes to the attributed provider group's portal, roster or outreach list.",
    ],
    systems: ["Open gaps per measure and year", "Provider attribution", "Prioritization rules"],
    why: "Prospective means flagging the gap during the year, while there's still time to close it, instead of finding it in the year-end report.",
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
    summary: "Accepted charts feed back to the engine",
    what: [
      "Accepted: the gap closes as compliant for the measurement year.",
      "Rejected: the gap stays open with the reason shown to the provider, who can resubmit before year end.",
      "An accepted chart counts as supplemental evidence: the analytics engine sees it on its next run, so the gap stays closed.",
    ],
    systems: ["Gap status service", "Supplemental data to the analytics engine"],
    why: "Closing the loop is what moves the provider group's quality scores, and everything upstream exists to get here.",
    live: { label: "See results on the dashboard", role: "provider", href: "/dashboard" },
  },
];
