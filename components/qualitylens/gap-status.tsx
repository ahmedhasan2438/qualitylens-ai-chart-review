import { Badge, type Tone } from "@/components/ui/badge";
import type { CareGap } from "@/lib/types";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

export function gapTone(g: Pick<CareGap, "status" | "compliance">): Tone {
  if (g.status === "Pending Review") return "amber";
  if (g.status === "Excluded") return "slate";
  return g.compliance === "Compliant" ? "green" : "red";
}

export function gapLabel(g: Pick<CareGap, "status" | "compliance">) {
  if (g.status === "Pending Review") return "Pending review";
  if (g.status === "Excluded") return "Excluded";
  return g.compliance === "Compliant" ? "Compliant" : "Non-compliant";
}

function Icon({ g }: { g: Pick<CareGap, "status" | "compliance"> }) {
  if (g.status === "Pending Review") return <Clock className="size-3" aria-hidden />;
  return g.compliance === "Compliant" ? (
    <CheckCircle2 className="size-3" aria-hidden />
  ) : (
    <XCircle className="size-3" aria-hidden />
  );
}

/** Status pill: always icon + text, never color alone. */
export function GapStatusBadge({ gap }: { gap: Pick<CareGap, "status" | "compliance"> }) {
  return (
    <Badge tone={gapTone(gap)}>
      <Icon g={gap} />
      {gapLabel(gap)}
    </Badge>
  );
}

/** Compact chip for tables: measure code + status. */
export function GapChip({ gap }: { gap: CareGap }) {
  return (
    <Badge tone={gapTone(gap)} title={`${gap.measure}: ${gapLabel(gap)}`}>
      <Icon g={gap} />
      <span className="font-semibold">{gap.measure}</span>
      <span className="sr-only">: {gapLabel(gap)}</span>
    </Badge>
  );
}
