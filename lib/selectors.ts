import { MEMBERS, PROVIDER_GROUPS } from "./seed";
import type { CareGap, DemoUser, Member, ProviderGroup } from "./types";

export function groupsFor(user: DemoUser | null): ProviderGroup[] {
  if (!user) return [];
  return PROVIDER_GROUPS.filter((g) => user.providerGroupIds.includes(g.id));
}

export function canSeeMember(user: DemoUser | null, member: Member | undefined) {
  return !!user && !!member && user.providerGroupIds.includes(member.providerGroupId);
}

export const membersInGroup = (groupId: string) => MEMBERS.filter((m) => m.providerGroupId === groupId);

export const gapsInGroup = (gaps: CareGap[], groupId: string) => gaps.filter((g) => g.providerGroupId === groupId);

export const gapsForMember = (gaps: CareGap[], memberId: string) => gaps.filter((g) => g.memberId === memberId);

export interface GapStats {
  total: number;
  open: number;
  pending: number;
  closed: number;
  compliant: number;
  complianceRate: number;
  closedByChartReview: number;
}

export function gapStats(gaps: CareGap[]): GapStats {
  const total = gaps.length;
  const compliant = gaps.filter((g) => g.compliance === "Compliant").length;
  return {
    total,
    open: gaps.filter((g) => g.status === "Open").length,
    pending: gaps.filter((g) => g.status === "Pending Review").length,
    closed: gaps.filter((g) => g.status === "Closed").length,
    compliant,
    complianceRate: total ? compliant / total : 0,
    closedByChartReview: gaps.filter((g) => g.status === "Closed" && g.source === "Chart review").length,
  };
}
