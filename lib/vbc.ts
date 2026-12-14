/**
 * Content and math for the value-based care explainer (/value-based-care).
 * Maria, Dr. Lee and every dollar figure here are invented, except VBC_FACTS, which cites CMS.
 */

export type StepId = "contract" | "assign" | "data" | "risk" | "plan" | "care" | "track" | "settle";

export interface CareYearStep {
  id: StepId;
  /** Short name on the loop. */
  label: string;
  title: string;
  summary: string;
  maria: string;
  team: string[];
  plan: string[];
}

export const CARE_YEAR: CareYearStep[] = [
  {
    id: "contract",
    label: "Agree",
    title: "Agree on the deal",
    summary:
      "A payer, such as Medicare, a health insurer or an employer, signs a contract with a group of doctors and hospitals. The group is often called an accountable care organization, or ACO.",
    maria: "Maria doesn't sign anything. Her coverage and her choice of doctors stay the same.",
    team: [
      "Accepts a yearly spending target for its patients",
      "Commits to quality goals, such as screenings and blood sugar control",
      "Agrees how savings will be split, and sometimes losses too",
    ],
    plan: [
      "Picks the payment model and which members it covers",
      "Sets the target from past costs, how sick the members are and expected price growth",
      "Caps gains and losses, and sets a minimum so chance swings don't trigger a payout",
    ],
  },
  {
    id: "assign",
    label: "Assign",
    title: "Decide who is responsible for whom",
    summary:
      "Each patient is matched to the group that provides most of their primary care. This is called attribution. It settles whose job it is to look after the whole person.",
    maria:
      "Maria sees Dr. Lee more than anyone else, so Dr. Lee's group is now accountable for her total cost and health. She can still see other doctors.",
    team: [
      "Receives a list of the patients it is accountable for",
      "Answers for all of their care, including hospitals it doesn't run",
    ],
    plan: [
      "Matches members to groups using visit history or the doctor they chose",
      "Updates the list as members join, leave or switch doctors",
    ],
  },
  {
    id: "data",
    label: "Connect",
    title: "Build one picture of each patient",
    summary:
      "Bills, medical records, lab results, pharmacy fills and hospital alerts usually sit in separate systems. Here they are combined, so nobody is working from half the story.",
    maria: "Maria goes to an emergency room across town. The health plan sees it and alerts Dr. Lee's office the next day.",
    team: [
      "Adds its own records, lab results and notes on needs like rides or food",
      "Sees care its patients received elsewhere",
    ],
    plan: [
      "Sends claims data every month, covering care from every provider",
      "Shares hospital alerts, pharmacy data, risk scores and lists of missing care",
    ],
  },
  {
    id: "risk",
    label: "Sort",
    title: "Find out who needs help first",
    summary:
      "Patients are sorted by how likely they are to get seriously ill. The same scores make the spending target fair: a group with sicker patients gets a higher one.",
    maria: "With both diabetes and heart failure, Maria is in the high-risk group. She gets attention first.",
    team: [
      "Puts its nurses and care managers where they matter most",
      "Watches people whose risk is rising, before they become high risk",
    ],
    plan: [
      "Calculates risk scores and adjusts the target to match",
      "Audits the scores, so patients aren't made to look sicker than they are",
    ],
  },
  {
    id: "plan",
    label: "Plan",
    title: "Spot missing care and make a plan",
    summary:
      "The team looks for care gaps: things that should have happened but have no record of being done. Then they agree on a plan with the patient.",
    maria: "Maria's yearly eye exam is overdue and her A1c blood sugar test needs repeating. She gets a care manager and a plan she helped write.",
    team: [
      "Works through its list of open care gaps",
      "Sends in the patient's chart when the care was done but never recorded",
    ],
    plan: [
      "Runs the quality rules that flag each gap",
      "Reviews submitted charts and closes the gap when the proof holds up",
    ],
  },
  {
    id: "care",
    label: "Care",
    title: "Catch problems early",
    summary:
      "A team led by the primary care doctor keeps in touch between visits. The aim is to deal with a problem while it is still small.",
    maria: "Maria's home scale shows a sudden gain, an early warning sign in heart failure. Her care manager calls that day, and she stays out of the hospital.",
    team: [
      "Offers regular check-ins, video visits and medication reviews",
      "Calls within two days of a hospital stay",
      "Arranges rides to appointments",
    ],
    plan: [
      "Keeps paying claims as usual through the year",
      "Often adds a small monthly fee per member to fund nurses and coordinators",
    ],
  },
  {
    id: "track",
    label: "Track",
    title: "Watch the same scorecard",
    summary: "Both sides follow the same numbers all year: cost, use of care, quality and patient experience. No one has to wait until December to find out how it went.",
    maria: "Maria's eye exam is done and recorded, so it counts toward the group's quality score.",
    team: [
      "Checks total spending per member per month",
      "Follows hospital stays, return stays within 30 days and ER visits",
      "Keeps closing care gaps before the year ends",
    ],
    plan: [
      "Sends a report every month or quarter",
      "Looks for early trouble: high spending, slipping quality or risk scores climbing too fast",
    ],
  },
  {
    id: "settle",
    label: "Settle",
    title: "Settle up and start again",
    summary:
      "Actual spending is compared with the target and adjusted for quality. If the group spent less and met its goals, the savings are shared. The results shape next year's deal.",
    maria: "Maria had a healthier year at home. The hospital stay she avoided is part of the savings.",
    team: [
      "Receives its share of the savings",
      "Pays back part of the overspend, if the contract includes losses",
      "Uses the results to pick next year's focus",
    ],
    plan: [
      "Waits about three to six months for late bills to arrive",
      "Calculates the final numbers and pays, or collects, the difference",
      "Sets the next target and may offer a deal with more risk",
    ],
  },
];

/* ------------------------------------------------------------------ settlement */

export const SETTLEMENT = {
  target: 10_000_000,
  fees: 150_000,
  /** Differences smaller than this share of the target are treated as chance. */
  minimumRate: 0.02,
  shareWhenMet: 0.5,
  shareWhenMissed: 0.25,
  lossShare: 0.5,
} as const;

export interface SettlementInput {
  actual: number;
  qualityMet: boolean;
  sharesLosses: boolean;
}

export interface SettlementResult {
  outcome: "saved" | "over" | "too-close";
  /** Target minus actual. Negative when the group overspent. */
  difference: number;
  /** Paid to the care team. Negative when the team owes the plan. */
  team: number;
  /** What the plan keeps of the savings, or absorbs of the overspend, before fees. */
  plan: number;
  /** The plan's result after the care management fees it already paid. */
  planNet: number;
}

/** Simplified for demonstration: no caps, and quality changes only the share of savings. */
export function settle({ actual, qualityMet, sharesLosses }: SettlementInput): SettlementResult {
  const { target, fees, minimumRate, shareWhenMet, shareWhenMissed, lossShare } = SETTLEMENT;
  const difference = target - actual;
  const counts = Math.abs(difference) >= target * minimumRate;

  let team = 0;
  if (counts && difference > 0) team = difference * (qualityMet ? shareWhenMet : shareWhenMissed);
  if (counts && difference < 0 && sharesLosses) team = difference * lossShare;

  const plan = difference - team;
  return {
    outcome: !counts ? "too-close" : difference > 0 ? "saved" : "over",
    difference,
    team,
    plan,
    planNet: plan - fees,
  };
}

/* ------------------------------------------------------------------ reference content */

export const PAYMENT_MODELS = [
  { name: "Pay for performance", how: "Normal payments, plus a bonus or a cut based on quality scores.", why: "to close care gaps and raise its quality ratings.", under: "No change", over: "No change" },
  { name: "Shared savings", how: "Normal payments, then a share of any savings at year end.", why: "to bring in groups that aren't ready to risk a loss.", under: "Keeps a share", over: "Owes nothing" },
  { name: "Shared savings and losses", how: "The same, but the share works in both directions.", why: "to give both sides a reason to watch total cost.", under: "Keeps a share, often larger", over: "Pays back a share" },
  { name: "Bundled payment", how: "One price for a whole episode, such as a knee replacement and recovery.", why: "to make the cost of surgery and recovery predictable.", under: "Keeps the difference", over: "Covers the difference" },
  { name: "Capitation", how: "A fixed amount per patient per month for all their care.", why: "to know its costs in advance, whatever the number of visits.", under: "Keeps the difference", over: "Covers the difference" },
] as const;

export const WHO_GAINS = [
  {
    who: "Patients",
    gain: "Fewer avoidable hospital stays, more prevention, and one team that knows the whole story.",
    risk: "A group could hold back care to save money. Quality goals are in the contract to prevent that.",
  },
  {
    who: "Care teams",
    gain: "Paid for results, not volume, with steadier income and money for nurses and outreach.",
    risk: "A group that takes on losses too early may not be able to pay them back.",
  },
  {
    who: "Health plans and employers",
    gain: "Costs grow more slowly, members are healthier, and quality ratings improve.",
    risk: "A target set too high, or sick patients scored as sicker, pays out savings that never happened.",
  },
] as const;

export const HEALTH_PLAN = {
  teams: [
    ["Contracting", "designs and negotiates the deals"],
    ["Actuaries", "set the target and adjust it for risk"],
    ["Data and analytics", "match patients to groups, send data and run the year-end math"],
    ["Network", "chooses the doctors and hospitals members are steered toward"],
    ["Provider support", "helps care teams use the data, and hands care management to clinics patients already trust"],
    ["Finance", "sets money aside, waits for late bills, then pays the settlement"],
    ["Compliance", "audits risk scores and contract terms"],
  ],
  measures: [
    ["Total cost of care", "spending per member per month, and how fast it grows"],
    ["Medical loss ratio", "the share of premiums spent on care"],
    ["Use of care", "hospital stays, return stays and ER visits per 1,000 members"],
    ["Quality", "HEDIS measures and Medicare Star Ratings"],
    ["Risk score trend", "whether patients are sicker or just coded that way"],
    ["Retention and satisfaction", "whether members stay, and how they rate their care"],
    ["Return on the program", "savings left after fees and running costs"],
  ],
  risks: [
    "A target set too generously",
    "Risk scores that make members look sicker than they are",
    "Members matched to the wrong group, or leaving mid-year",
    "Data that reaches care teams too late to act on",
    "Groups that can't cover the losses they agreed to share",
  ],
} as const;

export const TERMS = [
  ["Fee for service", "The traditional way to pay: a separate payment for each visit, test and procedure."],
  ["ACO", "Accountable care organization. Doctors, hospitals and others who share responsibility for a group of patients."],
  ["Attribution", "Matching each patient to the group responsible for them."],
  ["Benchmark", "The spending target for the year, adjusted for how sick the patients are."],
  ["Care gap", "Recommended care with no record of being done."],
  ["HEDIS", "A widely used set of quality measures for health plans, run by NCQA."],
  ["Enabler or MSO", "A company that gives practices the staff, software and contract help to take on value-based deals."],
  ["Stop-loss", "Protection against one very expensive patient."],
  ["FHIR", "A common format that lets health record systems share data."],
  ["HCC", "The categories Medicare uses to score how sick a patient is."],
  ["PMPM", "Per member per month. The usual way to compare spending between groups of different sizes."],
  ["Claims runout", "The wait after year end for late bills to arrive."],
] as const;

/** CMS fact sheet, Nov 17, 2026. */
export const VBC_FACTS = {
  acos: 472,
  earnedPct: 80,
  paid: "$4.9 billion",
  medicareSaved: "$2.5 billion",
  cmsDefinition: "https://www.cms.gov/priorities/innovation/key-concepts/value-based-care",
  source:
    "https://www.cms.gov/newsroom/fact-sheets/medicare-shared-savings-program-accountable-care-organizations-performance-year-2025-financial",
  howAcosWork: "https://www.medpac.gov/wp-content/uploads/2026/10/MedPAC_Payment_Basics_26_ACOs_FINAL_SEC.pdf",
} as const;
