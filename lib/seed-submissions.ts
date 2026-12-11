import { simulatedReview } from "./ai/review";
import { SAMPLE_CHARTS, fillSample } from "./sample-charts";
import { SEED_GAPS, fullName, groupById, memberById } from "./seed";
import type { AuditEvent, CareGap, ChartSubmission, Member } from "./types";
import { formatDate } from "./utils";

/**
 * Charts already waiting for the clinical review team when the demo starts,
 * submitted by other provider groups. ABC Health Care's gaps stay open so the
 * provider persona can submit them.
 */
const PENDING: { memberId: string; sampleId: string; submittedAt: string; submittedBy: string }[] = [
  { memberId: "m-linda", sampleId: "E3", submittedAt: "2026-11-23T14:12:00.000Z", submittedBy: "Dr. Priya Shah" },
  { memberId: "m-aisha", sampleId: "K1", submittedAt: "2026-11-26T16:40:00.000Z", submittedBy: "Dr. Kevin Lund" },
  { memberId: "m-david", sampleId: "K2", submittedAt: "2026-11-27T19:05:00.000Z", submittedBy: "Dr. Rosa Alvarez" },
  { memberId: "m-george", sampleId: "K3", submittedAt: "2026-11-29T13:30:00.000Z", submittedBy: "Dr. Rosa Alvarez" },
  { memberId: "m-linda", sampleId: "K4", submittedAt: "2026-11-29T21:15:00.000Z", submittedBy: "Dr. Priya Shah" },
];

/** Re-brands a sample chart for a member of another provider group. */
export function chartFor(member: Member, sampleId: string) {
  const s = SAMPLE_CHARTS.find((x) => x.id === sampleId)!;
  const group = groupById(member.providerGroupId)!;
  const pcp = `${member.pcp.replace(/^Dr\.\s*/, "")}, MD`;
  return fillSample(s, fullName(member), formatDate(member.dob), member.memberId)
    .replaceAll("ABC HEALTH CARE", group.name.toUpperCase())
    .replaceAll("(ABC Health Care)", `(${group.name})`)
    .replace(/(Maya Patel|Alan Brooks), MD/g, pcp);
}

export function seedState(): { gaps: CareGap[]; submissions: ChartSubmission[]; audit: AuditEvent[] } {
  const gaps = SEED_GAPS.map((g) => ({ ...g }));
  const submissions: ChartSubmission[] = [];
  const audit: AuditEvent[] = gaps.map((g) => {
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
          : `${g.measure} gap generated for ${fullName(m)}: eligible, not excluded, no qualifying evidence found.`,
    };
  });

  PENDING.forEach((p, i) => {
    const sample = SAMPLE_CHARTS.find((s) => s.id === p.sampleId)!;
    const member = memberById(p.memberId)!;
    const gap = gaps.find((g) => g.memberId === p.memberId && g.measure === sample.measure);
    if (!gap || gap.status !== "Open") throw new Error(`Seed submission ${p.sampleId} needs an open gap for ${p.memberId}`);
    const documentText = chartFor(member, p.sampleId);
    const aiReview = { ...simulatedReview(sample.measure, documentText), latencyMs: 1800 + i * 137 };
    submissions.push({
      id: `sub-seed-${i + 1}`,
      gapId: gap.id,
      memberId: member.id,
      measure: sample.measure,
      submittedBy: p.submittedBy,
      submittedAt: p.submittedAt,
      documentName: sample.documentName,
      documentText,
      serviceDate: sample.serviceDate,
      sampleId: sample.id,
      aiReview,
    });
    Object.assign(gap, { status: "Pending Review", manageable: false, lastUpdated: p.submittedAt });
    audit.push(
      { id: `a-seed-sub-${i}`, gapId: gap.id, at: p.submittedAt, actor: p.submittedBy, action: "Chart submitted", detail: `${sample.documentName} submitted for ${sample.measure}.` },
      {
        id: `a-seed-ai-${i}`,
        gapId: gap.id,
        at: new Date(new Date(p.submittedAt).getTime() + 2000).toISOString(),
        actor: "AI chart review (simulated)",
        action: `AI review: ${aiReview.status}`,
        detail: `Confidence ${Math.round(aiReview.confidence * 100)}%. ${aiReview.reason}`,
      },
    );
  });

  return { gaps, submissions: submissions.reverse(), audit };
}
