"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEMO_USERS, SEED_GAPS, fullName, memberById } from "./seed";
import type {
  AIReview,
  AuditEvent,
  CareGap,
  ChartSubmission,
  DemoUser,
  RejectReason,
  Role,
} from "./types";
import { uid } from "./utils";

interface SubmitInput {
  gapId: string;
  documentName: string;
  documentText: string;
  serviceDate: string;
  sampleId?: string;
  aiReview: AIReview;
}

interface DecideInput {
  submissionId: string;
  decision: "Accepted" | "Rejected";
  reasonCode?: RejectReason;
  comment: string;
  agreeWithAI: boolean;
}

interface DemoState {
  user: DemoUser | null;
  gaps: CareGap[];
  submissions: ChartSubmission[];
  audit: AuditEvent[];
  liveAI: boolean;

  login: (role: Role) => void;
  logout: () => void;
  setLiveAI: (on: boolean) => void;
  submitChart: (input: SubmitInput) => string;
  decide: (input: DecideInput) => void;
  resetDemo: () => void;
}

const now = () => new Date().toISOString();

function seedAudit(): AuditEvent[] {
  return SEED_GAPS.map((g) => {
    const m = memberById(g.memberId)!;
    return {
      id: `a-seed-${g.id}`,
      gapId: g.id,
      at: `${g.lastUpdated}T08:00:00.000Z`,
      actor: g.source === "Analytics engine" ? "Analytics engine" : `${g.source} integration`,
      action: g.compliance === "Compliant" ? "Gap closed" : "Gap opened",
      detail:
        g.compliance === "Compliant"
          ? `${g.measure} satisfied for ${fullName(m)} from ${g.source.toLowerCase()} data.`
          : `${g.measure} gap generated for ${fullName(m)}: no qualifying evidence in warehouse data.`,
    };
  });
}

const initial = () => ({
  user: null,
  gaps: SEED_GAPS.map((g) => ({ ...g })),
  submissions: [] as ChartSubmission[],
  audit: seedAudit(),
  liveAI: false,
});

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      ...initial(),

      login: (role) => set({ user: DEMO_USERS[role] }),
      logout: () => set({ user: null }),
      setLiveAI: (on) => set({ liveAI: on }),

      submitChart: ({ gapId, documentName, documentText, serviceDate, sampleId, aiReview }) => {
        const { user, gaps } = get();
        const gap = gaps.find((g) => g.id === gapId);
        if (!gap) throw new Error(`Unknown gap ${gapId}`);
        const id = uid("sub");
        const at = now();
        const actor = user?.name ?? "Provider user";
        const submission: ChartSubmission = {
          id,
          gapId,
          memberId: gap.memberId,
          measure: gap.measure,
          submittedBy: actor,
          submittedAt: at,
          documentName,
          documentText,
          serviceDate,
          sampleId,
          aiReview,
        };
        set((s) => ({
          submissions: [submission, ...s.submissions],
          gaps: s.gaps.map((g) =>
            g.id === gapId ? { ...g, status: "Pending Review", manageable: false, lastUpdated: at } : g,
          ),
          audit: [
            {
              id: uid("a"),
              gapId,
              at: new Date(new Date(at).getTime() + 1).toISOString(),
              actor: `AI chart review (${aiReview.engine})`,
              action: `AI review: ${aiReview.status}`,
              detail: `Confidence ${Math.round(aiReview.confidence * 100)}%. ${aiReview.reason}`,
            },
            {
              id: uid("a"),
              gapId,
              at,
              actor,
              action: "Chart submitted",
              detail: `${documentName} submitted for ${gap.measure} (service date ${serviceDate}).`,
            },
            ...s.audit,
          ],
        }));
        return id;
      },

      decide: ({ submissionId, decision, reasonCode, comment, agreeWithAI }) => {
        const { user, submissions } = get();
        const sub = submissions.find((x) => x.id === submissionId);
        if (!sub) return;
        const at = now();
        const reviewer = user?.name ?? "Clinical reviewer";
        const accepted = decision === "Accepted";
        set((s) => ({
          submissions: s.submissions.map((x) =>
            x.id === submissionId
              ? { ...x, clinicianDecision: { reviewer, decision, reasonCode, comment, agreeWithAI, decidedAt: at } }
              : x,
          ),
          gaps: s.gaps.map((g) =>
            g.id === sub.gapId
              ? {
                  ...g,
                  status: accepted ? "Closed" : "Open",
                  compliance: accepted ? "Compliant" : "Non-Compliant",
                  manageable: !accepted,
                  lastUpdated: at,
                  source: accepted ? "Chart review" : g.source,
                }
              : g,
          ),
          audit: [
            {
              id: uid("a"),
              gapId: sub.gapId,
              at,
              actor: reviewer,
              action: accepted ? "Chart accepted: gap closed" : "Chart rejected: gap remains open",
              detail: [
                reasonCode,
                comment,
                agreeWithAI ? "Reviewer agreed with AI." : "Reviewer overrode AI.",
              ]
                .filter(Boolean)
                .join(" · "),
            },
            ...s.audit,
          ],
        }));
      },

      resetDemo: () => set({ ...initial(), user: get().user }),
    }),
    {
      name: "qualitylens-demo-v2",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

// Hydration flag, set once persisted state has loaded on the client.
export const useHydrated = create<{ hydrated: boolean }>(() => ({ hydrated: false }));
