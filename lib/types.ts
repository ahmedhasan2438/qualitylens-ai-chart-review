export type Role = "provider" | "clinician";

export type MeasureCode = "KED" | "EED" | "CBP" | "BCS" | "GSD" | "COL";

export type GapStatus = "Open" | "Pending Review" | "Closed" | "Excluded";
export type Compliance = "Compliant" | "Non-Compliant";

export type AIStatus = "Met" | "Not Met" | "Needs Human Review";

export interface ProviderGroup {
  id: string;
  name: string;
  tin: string;
  region: string;
}

export interface Member {
  id: string;
  providerGroupId: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: "F" | "M";
  memberId: string;
  pcp: string;
  conditions: string[];
}

export interface CareGap {
  id: string;
  memberId: string;
  /** Provider group (TIN) the member and gap are attributed to. */
  providerGroupId: string;
  measure: MeasureCode;
  measurementYear: number;
  status: GapStatus;
  compliance: Compliance;
  /** Only open, non-compliant KED/EED gaps can be managed in this prototype. */
  manageable: boolean;
  dueDate: string;
  lastUpdated: string;
  /** How the current compliance was established. */
  source: "Claims" | "Lab feed" | "Chart review" | "Analytics engine";
}

export interface Evidence {
  quote: string;
  element: string;
  date?: string;
}

export interface RuleCheck {
  rule: string;
  passed: boolean;
  detail: string;
}

export interface AIReview {
  measure: MeasureCode;
  status: AIStatus;
  evidence: Evidence[];
  missingElements: string[];
  confidence: number;
  reason: string;
  ruleChecks: RuleCheck[];
  engine: "simulated" | "llm";
  modelVersion: string;
  promptVersion: string;
  latencyMs: number;
  examDate?: string;
}

export type RejectReason =
  | "Insufficient documentation"
  | "Service date outside measurement year"
  | "Test ordered, not resulted"
  | "Non-qualifying exam or provider"
  | "Wrong member or illegible chart"
  | "Other";

export interface ClinicianDecision {
  reviewer: string;
  decision: "Accepted" | "Rejected";
  reasonCode?: RejectReason;
  comment: string;
  agreeWithAI: boolean;
  decidedAt: string;
}

export interface ChartSubmission {
  id: string;
  gapId: string;
  memberId: string;
  measure: MeasureCode;
  submittedBy: string;
  submittedAt: string;
  documentName: string;
  documentText: string;
  serviceDate: string;
  sampleId?: string;
  aiReview: AIReview;
  clinicianDecision?: ClinicianDecision;
}

export interface AuditEvent {
  id: string;
  gapId: string;
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export interface DemoUser {
  role: Role;
  name: string;
  title: string;
  org: string;
  username: string;
  /** Provider groups this user can see. Clinicians see every group. */
  providerGroupIds: string[];
}
