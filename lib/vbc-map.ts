/**
 * The value-based care ecosystem: who is in it, and what moves between them.
 * Simplified for demonstration. Every link joins two neighbours on the map in
 * components/qualitylens/ecosystem-map.tsx, so a new link needs a new connector there.
 */

export type ActorId = "funders" | "makers" | "plan" | "community" | "team" | "enabler" | "patient";
export type FlowId = "money" | "data" | "care" | "risk";

export interface Actor {
  id: ActorId;
  name: string;
  /** Who this is in real life. */
  who: string;
  does: string;
  gives: string;
  gets: string;
  maria: string;
}

export const ACTORS: Record<ActorId, Actor> = {
  funders: {
    id: "funders",
    name: "Employers and government",
    who: "Medicare, state Medicaid programs, and companies that buy coverage for their staff",
    does: "Pay for the coverage and set the rules. Medicare also designs and tests new payment models that others copy.",
    gives: "Premiums, program funding, and the quality standards everyone is measured on",
    gets: "Costs they can predict, and proof that the care is good",
    maria: "Maria is 68, so Medicare pays for most of her care.",
  },
  makers: {
    id: "makers",
    name: "Drug and device makers",
    who: "Companies that make medicines, monitors and implants",
    does: "Sometimes agree to be paid by results. If a product doesn't work as promised, they pay some of the price back.",
    gives: "Refunds tied to how patients actually do",
    gets: "Coverage for their products",
    maria: "If Maria's heart medicine doesn't keep people like her out of the hospital, its maker refunds part of the cost.",
  },
  plan: {
    id: "plan",
    name: "Health plan",
    who: "The payer: a private insurer, or Medicare and Medicaid when they pay directly",
    does: "Designs the deal, pays for care, and collects the data. It sets the spending target, matches patients to care teams and works out the savings.",
    gives: "Payments, claims data, hospital alerts and lists of missing care",
    gets: "Healthier members, steadier costs and better quality ratings",
    maria: "The plan sees every bill for Maria, from every provider, so it can spot what one clinic can't.",
  },
  community: {
    id: "community",
    name: "Community groups",
    who: "Food banks, housing programs, ride services and other local nonprofits",
    does: "Help with the things outside a clinic that make people sick, such as no ride, no safe home or not enough food.",
    gives: "Meals, rides and housing help",
    gets: "Referrals, and sometimes funding from the plan",
    maria: "Maria stopped driving. A local ride service takes her to her eye exam.",
  },
  team: {
    id: "team",
    name: "Care team",
    who: "Primary care practices, hospitals, and the groups they form, such as ACOs and clinically integrated networks",
    does: "Looks after the patient and answers for the results: health, experience and total cost.",
    gives: "Care, medical records and proof that care was done",
    gets: "Normal payments, plus a share of savings when goals are met",
    maria: "Dr. Lee leads the team. A nurse, a care manager and a pharmacist work alongside.",
  },
  enabler: {
    id: "enabler",
    name: "Enablers",
    who: "Support companies and management services organizations (MSOs)",
    does: "Give smaller practices what they could not build alone: software, data analysis, care managers and contract help. Some also take on the financial risk.",
    gives: "Tools, staff and a cushion against losses",
    gets: "Fees, or a share of the savings",
    maria: "Dr. Lee's practice is small. An enabler supplies the software that flags Maria's weight gain.",
  },
  patient: {
    id: "patient",
    name: "Patient",
    who: "The person all of this is for",
    does: "Sets the goals with the care team, and takes part in the plan. What matters most to the patient should shape the care.",
    gives: "Goals, feedback and readings from home",
    gets: "One team that knows the whole story, and fewer trips to the hospital",
    maria: "Maria wants to keep gardening and stay out of the hospital. Her care plan starts there.",
  },
};

export interface FlowStep {
  from: ActorId;
  to: ActorId;
  /** Moves in both directions. */
  both?: boolean;
  what: string;
}

export interface Flow {
  id: FlowId;
  name: string;
  title: string;
  summary: string;
  steps: FlowStep[];
}

export const FLOWS: Flow[] = [
  {
    id: "money",
    name: "Money",
    title: "Money follows results",
    summary: "The bills still get paid. What's new is the last part: extra money when patients do well and costs stay down.",
    steps: [
      { from: "funders", to: "plan", what: "Premiums and program funding" },
      { from: "plan", to: "team", what: "Payment for care, monthly support fees and a share of savings" },
      { from: "plan", to: "enabler", what: "A share of savings, for the practices it supports" },
      { from: "plan", to: "community", what: "Funding for meals, rides and housing help" },
      { from: "makers", to: "plan", what: "Refunds when a product falls short" },
    ],
  },
  {
    id: "data",
    name: "Data",
    title: "Data goes both ways",
    summary: "The plan sees every bill but not the exam room. The care team sees the exam room but not every bill. They need each other's half.",
    steps: [
      { from: "plan", to: "team", both: true, what: "Claims, alerts and care gaps go out. Records, lab results and charts come back." },
      { from: "enabler", to: "team", what: "Lists of who needs help first" },
      { from: "patient", to: "team", what: "Goals, feedback and home readings" },
      { from: "team", to: "community", what: "Referrals, with the patient's permission" },
      { from: "plan", to: "funders", what: "Quality scores and cost reports" },
    ],
  },
  {
    id: "care",
    name: "Care",
    title: "Care reaches the patient from several sides",
    summary: "The primary care team leads. Others fill the gaps it can't cover alone.",
    steps: [
      { from: "team", to: "patient", what: "Visits, calls, prevention and follow-up" },
      { from: "enabler", to: "team", what: "Extra nurses, care managers and pharmacists" },
      { from: "community", to: "patient", what: "Food, rides and a safe place to live" },
    ],
  },
  {
    id: "risk",
    name: "Risk",
    title: "Risk moves closer to the care",
    summary: "Risk means who loses money if care costs more than planned. Value-based care hands some of it to the people who can do something about it.",
    steps: [
      { from: "funders", to: "plan", what: "The plan takes a fixed premium and covers the bills. Some large employers keep this risk themselves." },
      { from: "plan", to: "team", what: "None, some or all of the risk, depending on the contract" },
      { from: "plan", to: "enabler", what: "Risk that a small practice couldn't survive" },
      { from: "plan", to: "makers", what: "Part of the cost when a product doesn't work" },
    ],
  },
];

/** The pairs of neighbours joined on the map. */
export const LINKS = [
  ["funders", "plan"],
  ["makers", "plan"],
  ["community", "plan"],
  ["plan", "team"],
  ["plan", "enabler"],
  ["community", "team"],
  ["team", "enabler"],
  ["community", "patient"],
  ["team", "patient"],
] as const satisfies readonly (readonly [ActorId, ActorId])[];

export type Direction = "forward" | "back" | "both";

/** Which way a flow runs along a link, read from the link's first actor to its second. Null when it doesn't use the link. */
export function directionOn(flow: Flow, [a, b]: readonly [ActorId, ActorId]): Direction | null {
  const step = flow.steps.find((s) => (s.from === a && s.to === b) || (s.from === b && s.to === a));
  if (!step) return null;
  if (step.both) return "both";
  return step.from === a ? "forward" : "back";
}

/** How the plan keeps a contract fair to both sides. */
export const FAIR_DEAL = [
  ["Who counts", "Attribution", "Each member is matched to one group, so it is clear who answers for them."],
  ["How sick they are", "Risk adjustment", "Groups with sicker patients get a higher target, so no one gains by turning them away."],
  ["What's a fair target", "Benchmark and trend", "The target starts from past spending, then allows for rising prices in the area."],
  ["Plain bad luck", "Stop-loss", "Very expensive cases, such as a transplant, are capped. One patient can't sink a practice."],
] as const;
