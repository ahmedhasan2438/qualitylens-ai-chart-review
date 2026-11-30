import type { CareGap, Compliance, DemoUser, GapStatus, MeasureCode, Member, ProviderGroup } from "./types";
import { MEASUREMENT_YEAR } from "./utils";

// All people, IDs and organizations below are fictional.

export const PROVIDER_GROUPS: ProviderGroup[] = [
  { id: "pg-abc", name: "ABC Health Care", tin: "XX-XXX1024", region: "Northeast" },
  { id: "pg-riverside", name: "Riverside Family Medicine", tin: "XX-XXX2087", region: "Midwest" },
  { id: "pg-lakeview", name: "Lakeview Primary Partners", tin: "XX-XXX3311", region: "South" },
];

export const MEMBERS: Member[] = [
  { id: "m-john", providerGroupId: "pg-abc", firstName: "John", lastName: "Doe", dob: "1961-04-12", gender: "M", memberId: "QL100231", pcp: "Dr. Maya Patel", conditions: ["Type 2 diabetes", "Hypertension"] },
  { id: "m-jane", providerGroupId: "pg-abc", firstName: "Jane", lastName: "Doe", dob: "1958-09-03", gender: "F", memberId: "QL100232", pcp: "Dr. Maya Patel", conditions: ["Type 2 diabetes", "Hyperlipidemia"] },
  { id: "m-robert", providerGroupId: "pg-abc", firstName: "Robert", lastName: "Chen", dob: "1955-01-27", gender: "M", memberId: "QL100417", pcp: "Dr. Alan Brooks", conditions: ["Type 2 diabetes", "Hypertension", "CKD stage 2"] },
  { id: "m-maria", providerGroupId: "pg-abc", firstName: "Maria", lastName: "Gonzalez", dob: "1967-06-19", gender: "F", memberId: "QL100588", pcp: "Dr. Alan Brooks", conditions: ["Type 2 diabetes"] },
  { id: "m-patricia", providerGroupId: "pg-abc", firstName: "Patricia", lastName: "Hall", dob: "1963-02-14", gender: "F", memberId: "QL100702", pcp: "Dr. Maya Patel", conditions: ["Type 2 diabetes", "Hypertension"] },
  { id: "m-michael", providerGroupId: "pg-abc", firstName: "Michael", lastName: "Ross", dob: "1975-07-09", gender: "M", memberId: "QL100856", pcp: "Dr. Alan Brooks", conditions: ["Type 2 diabetes"] },
  { id: "m-aisha", providerGroupId: "pg-riverside", firstName: "Aisha", lastName: "Thompson", dob: "1972-11-08", gender: "F", memberId: "QL200114", pcp: "Dr. Kevin Lund", conditions: ["Type 2 diabetes", "Hypertension"] },
  { id: "m-william", providerGroupId: "pg-riverside", firstName: "William", lastName: "Brooks", dob: "1949-03-02", gender: "M", memberId: "QL200359", pcp: "Dr. Kevin Lund", conditions: ["Type 2 diabetes", "Hypertension"] },
  { id: "m-linda", providerGroupId: "pg-riverside", firstName: "Linda", lastName: "Nguyen", dob: "1964-08-23", gender: "F", memberId: "QL200476", pcp: "Dr. Priya Shah", conditions: ["Type 1 diabetes"] },
  { id: "m-david", providerGroupId: "pg-lakeview", firstName: "David", lastName: "Okafor", dob: "1970-12-14", gender: "M", memberId: "QL300082", pcp: "Dr. Rosa Alvarez", conditions: ["Type 2 diabetes", "Hypertension"] },
  { id: "m-emily", providerGroupId: "pg-lakeview", firstName: "Emily", lastName: "Carter", dob: "1980-05-30", gender: "F", memberId: "QL300145", pcp: "Dr. Rosa Alvarez", conditions: ["Type 1 diabetes"] },
  { id: "m-george", providerGroupId: "pg-lakeview", firstName: "George", lastName: "Miller", dob: "1952-10-05", gender: "M", memberId: "QL300267", pcp: "Dr. Rosa Alvarez", conditions: ["Type 2 diabetes", "Hypertension"] },
];

const MANAGEABLE: MeasureCode[] = ["KED", "EED"];

function gap(memberId: string, measure: MeasureCode, compliance: Compliance, lastUpdated = "2026-10-01"): CareGap {
  const status: GapStatus = compliance === "Compliant" ? "Closed" : "Open";
  const member = MEMBERS.find((m) => m.id === memberId);
  if (!member) throw new Error(`Seed gap for unknown member ${memberId}`);
  return {
    id: `g-${memberId.slice(2)}-${measure.toLowerCase()}`,
    memberId,
    providerGroupId: member.providerGroupId,
    measure,
    measurementYear: MEASUREMENT_YEAR,
    status,
    compliance,
    manageable: status === "Open" && MANAGEABLE.includes(measure),
    dueDate: `${MEASUREMENT_YEAR}-12-31`,
    lastUpdated,
    source: compliance === "Compliant" ? (measure === "KED" ? "Lab feed" : "Claims") : "Analytics engine",
  };
}

const NC: Compliance = "Non-Compliant";
const C: Compliance = "Compliant";

export const SEED_GAPS: CareGap[] = [
  gap("m-john", "KED", NC), gap("m-john", "EED", C, "2026-06-12"), gap("m-john", "CBP", NC), gap("m-john", "COL", C, "2026-02-20"),
  gap("m-jane", "EED", NC), gap("m-jane", "KED", C, "2026-04-03"), gap("m-jane", "GSD", NC), gap("m-jane", "BCS", C, "2026-05-15"),
  gap("m-robert", "KED", NC), gap("m-robert", "EED", NC), gap("m-robert", "CBP", C, "2026-09-09"),
  gap("m-maria", "KED", C, "2026-07-21"), gap("m-maria", "EED", NC), gap("m-maria", "BCS", NC), gap("m-maria", "GSD", C, "2026-08-02"),
  gap("m-patricia", "KED", NC), gap("m-patricia", "EED", NC), gap("m-patricia", "BCS", C, "2026-04-09"), gap("m-patricia", "CBP", C, "2026-07-30"),
  gap("m-michael", "KED", C, "2026-05-19"), gap("m-michael", "EED", NC), gap("m-michael", "GSD", NC), gap("m-michael", "COL", NC),
  gap("m-aisha", "KED", NC), gap("m-aisha", "EED", C, "2026-03-30"), gap("m-aisha", "BCS", C, "2026-01-18"), gap("m-aisha", "CBP", NC),
  gap("m-william", "KED", NC), gap("m-william", "CBP", NC), gap("m-william", "COL", NC),
  gap("m-linda", "KED", NC), gap("m-linda", "EED", NC), gap("m-linda", "GSD", C, "2026-06-28"), gap("m-linda", "BCS", NC),
  gap("m-david", "KED", NC), gap("m-david", "EED", C, "2026-05-05"), gap("m-david", "CBP", C, "2026-08-14"),
  gap("m-emily", "KED", C, "2026-02-11"), gap("m-emily", "EED", C, "2026-04-22"), gap("m-emily", "GSD", NC),
  gap("m-george", "KED", NC), gap("m-george", "EED", NC), gap("m-george", "COL", C, "2026-03-03"), gap("m-george", "CBP", NC),
];

export const DEMO_USERS: Record<"provider" | "clinician", DemoUser> = {
  provider: {
    role: "provider",
    name: "Dr. Maya Patel",
    title: "Quality coordinator",
    org: "ABC Health Care",
    username: "maya.patel",
    providerGroupIds: ["pg-abc"],
  },
  clinician: {
    role: "clinician",
    name: "Sam Rivera, RN",
    title: "Clinical reviewer",
    org: "Health plan clinical review team",
    username: "sam.rivera",
    providerGroupIds: ["pg-abc", "pg-riverside", "pg-lakeview"],
  },
};

export const memberById = (id: string) => MEMBERS.find((m) => m.id === id);
export const groupById = (id: string) => PROVIDER_GROUPS.find((g) => g.id === id);
export const fullName = (m: Member) => `${m.firstName} ${m.lastName}`;
