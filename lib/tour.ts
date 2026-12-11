"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { useDemo } from "./store";
import type { Role } from "./types";

type DemoSnapshot = ReturnType<typeof useDemo.getState>;

export type TourPath = "accept" | "reject";

export type TourAction =
  /** Switching persona always lands on that persona's home page (the role guard redirects there). */
  | { label: string; kind: "login"; role: Role; href: "/dashboard" | "/review" }
  | { label: string; kind: "start"; path: TourPath }
  | { label: string; kind: "href"; href: string; end?: boolean }
  | { label: string; kind: "end" };

export interface TourStep {
  /** Path this step lives on. */
  route: RegExp;
  /** Where "Resume" sends the visitor if they wander off. */
  href: string;
  /** Matches an element's data-tour attribute. */
  target: string;
  title: string;
  body: string;
  /** How the step completes. */
  advance: "next" | "click" | { route: RegExp } | { when: (s: DemoSnapshot) => boolean };
  /** Replace the Next button with these actions. */
  actions?: TourAction[];
}

const SUB = /^\/submissions\/[^/]+$/;
const REVIEW = /^\/review\/[^/]+$/;

const ACCEPT: TourStep[] = [
  {
    route: /^\/login$/,
    href: "/login",
    target: "persona-provider",
    title: "Start as a provider",
    body: "You're Dr. Maya Patel, quality coordinator at ABC Health Care. Click her card to sign in.",
    advance: "click",
  },
  {
    route: /^\/dashboard$/,
    href: "/dashboard",
    target: "group-header",
    title: "One provider group's view",
    body: "The analytics engine flags a care gap when an eligible member has no qualifying evidence. You see only members attributed to ABC Health Care.",
    advance: "next",
  },
  {
    route: /^\/dashboard$/,
    href: "/dashboard",
    target: "measures",
    title: "Measures at a glance",
    body: "KED and EED gaps can be closed by submitting a chart for AI-assisted review. The other measures close from claims data.",
    advance: "next",
  },
  {
    route: /^\/dashboard$/,
    href: "/dashboard",
    target: "member-link-m-john",
    title: "Open John Doe",
    body: "John has an open, non-compliant KED (kidney health evaluation) gap. Click his name.",
    advance: "click",
  },
  {
    route: /^\/members\/m-john$/,
    href: "/members/m-john",
    target: "manage-g-john-ked",
    title: "Manage the KED gap",
    body: "Manage appears only on open KED and EED gaps. Click it to submit a chart.",
    advance: "click",
  },
  {
    route: /\/gaps\/g-john-ked\/manage$/,
    href: "/members/m-john/gaps/g-john-ked/manage",
    target: "requirements",
    title: "What closes the gap",
    body: "Before uploading, the provider sees what counts and what doesn't, like an order or referral. That cuts bad submissions at the source.",
    advance: "next",
  },
  {
    route: /\/gaps\/g-john-ked\/manage$/,
    href: "/members/m-john/gaps/g-john-ked/manage",
    target: "sample-K1",
    title: "Pick a chart",
    body: "Choose sample K1, an office visit with eGFR and uACR results. You could also upload one of the downloadable sample PDFs.",
    advance: "click",
  },
  {
    route: /\/gaps\/g-john-ked\/manage$/,
    href: "/members/m-john/gaps/g-john-ked/manage",
    target: "submit-card",
    title: "Attest and submit",
    body: "Tick the attestation and click Submit for AI review. The review takes a couple of seconds.",
    advance: { route: SUB },
  },
  {
    route: SUB,
    href: "/dashboard",
    target: "ai-panel",
    title: "The AI's assessment",
    body: "Met, at 94% confidence. The model pulls evidence as exact quotes, then deterministic measure rules check it: both tests, resulted, dated in 2026.",
    advance: "next",
  },
  {
    route: SUB,
    href: "/dashboard",
    target: "chart",
    title: "Evidence in context",
    body: "Every quote is highlighted in the chart, so the clinician starts from the evidence instead of reading the chart cold.",
    advance: "next",
  },
  {
    route: SUB,
    href: "/dashboard",
    target: "decision-banner",
    title: "The AI is advisory",
    body: "The gap is now Pending review. Only a clinician can close it. Switch to the clinical review team to see the other side.",
    advance: "next",
    actions: [{ label: "Switch to clinician", kind: "login", role: "clinician", href: "/review" }],
  },
  {
    route: /^\/review$/,
    href: "/review",
    target: "queue-g-john-ked",
    title: "The review queue",
    body: "John's chart sits alongside charts from other provider groups, with the AI result, confidence and turnaround target. Open it.",
    advance: "click",
  },
  {
    route: REVIEW,
    href: "/review",
    target: "decision-card",
    title: "Make the call",
    body: "Choose Accept, confirm you agree with the AI, then click Accept chart and close gap.",
    advance: { when: (s) => s.gaps.find((g) => g.id === "g-john-ked")?.status === "Closed" },
  },
  {
    route: REVIEW,
    href: "/review",
    target: "decision-done",
    title: "Gap closed",
    body: "KED is closed for 2026, and your agreement with the AI is logged for quality tracking. Now look at it from the provider's side.",
    advance: "next",
    actions: [{ label: "Switch to provider", kind: "login", role: "provider", href: "/dashboard" }],
  },
  {
    route: /^\/dashboard$/,
    href: "/dashboard",
    target: "kpis",
    title: "The loop is closed",
    body: "Closed via chart review went up, and John's KED chip is now green. Want to see how a rejection works?",
    advance: "next",
    actions: [
      { label: "Try the rejection path", kind: "start", path: "reject" },
      { label: "Finish", kind: "end" },
    ],
  },
];

const REJECT: TourStep[] = [
  {
    route: /^\/dashboard$/,
    href: "/dashboard",
    target: "member-link-m-jane",
    title: "Now a harder case",
    body: "Jane Doe has an open eye exam (EED) gap. Open her record.",
    advance: "click",
  },
  {
    route: /^\/members\/m-jane$/,
    href: "/members/m-jane",
    target: "manage-g-jane-eed",
    title: "Manage the EED gap",
    body: "Click Manage to submit a chart for Jane's diabetic eye exam.",
    advance: "click",
  },
  {
    route: /\/gaps\/g-jane-eed\/manage$/,
    href: "/members/m-jane/gaps/g-jane-eed/manage",
    target: "sample-E2",
    title: "A referral is not an exam",
    body: "Sample E2 says Jane was referred to ophthalmology and has an appointment booked. Pick it.",
    advance: "click",
  },
  {
    route: /\/gaps\/g-jane-eed\/manage$/,
    href: "/members/m-jane/gaps/g-jane-eed/manage",
    target: "submit-card",
    title: "Attest and submit",
    body: "Tick the attestation and submit for AI review.",
    advance: { route: SUB },
  },
  {
    route: SUB,
    href: "/members/m-jane",
    target: "ai-panel",
    title: "Not Met",
    body: "The AI recognises that a referral or scheduled appointment isn't a completed eye exam, and it highlights those lines in amber.",
    advance: "next",
    actions: [{ label: "Switch to clinician", kind: "login", role: "clinician", href: "/review" }],
  },
  {
    route: /^\/review$/,
    href: "/review",
    target: "queue-g-jane-eed",
    title: "Open Jane's chart",
    body: "Find Jane Doe's EED submission in the queue and open it.",
    advance: "click",
  },
  {
    route: REVIEW,
    href: "/review",
    target: "decision-card",
    title: "Reject with a reason",
    body: "Choose Reject, pick a reason such as Insufficient documentation, add a note for the provider, then click Reject chart.",
    advance: {
      when: (s) => s.submissions.some((x) => x.gapId === "g-jane-eed" && x.clinicianDecision?.decision === "Rejected"),
    },
  },
  {
    route: REVIEW,
    href: "/review",
    target: "decision-done",
    title: "Gap stays open",
    body: "The rejection and its reason are logged. Switch back to see what the provider sees.",
    advance: "next",
    actions: [{ label: "Switch to provider", kind: "login", role: "provider", href: "/dashboard" }],
  },
  {
    route: /^\/dashboard$/,
    href: "/dashboard",
    target: "member-link-m-jane",
    title: "Back to Jane Doe",
    body: "Jane's EED chip is red again. Open her record to see what the clinician sent back.",
    advance: "click",
  },
  {
    route: /^\/members\/m-jane$/,
    href: "/members/m-jane",
    target: "gap-g-jane-eed",
    title: "Feedback to the provider",
    body: "Jane's EED gap stays open with the clinician's reason, and Manage is back, so a new chart can go in before the gap year ends.",
    advance: "next",
    actions: [
      { label: "See how it all fits together", kind: "href", href: "/how-it-works", end: true },
      { label: "Finish", kind: "end" },
    ],
  },
];

export const TOUR_PATHS: Record<TourPath, TourStep[]> = { accept: ACCEPT, reject: REJECT };

interface TourState {
  active: boolean;
  path: TourPath;
  index: number;
  begin: (path: TourPath) => void;
  next: () => void;
  back: () => void;
  end: () => void;
}

export const useTour = create<TourState>()(
  persist(
    (set, get) => ({
      active: false,
      path: "accept",
      index: 0,
      begin: (path) => set({ active: true, path, index: 0 }),
      next: () => {
        const { index, path } = get();
        if (index >= TOUR_PATHS[path].length - 1) set({ active: false });
        else set({ index: index + 1 });
      },
      back: () => set((s) => ({ index: Math.max(0, s.index - 1) })),
      end: () => set({ active: false }),
    }),
    { name: "qualitylens-tour", storage: createJSONStorage(() => sessionStorage) },
  ),
);
