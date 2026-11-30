import type { Tone } from "@/components/ui/badge";
import { ageInDays } from "./utils";

/** Target turnaround for a clinician decision, in days. */
export const SLA_DAYS = 5;

export function slaBadge(submittedAt: string): { tone: Tone; label: string } {
  const age = ageInDays(submittedAt);
  if (age > SLA_DAYS) return { tone: "red", label: `Overdue by ${age - SLA_DAYS}d` };
  if (age >= SLA_DAYS - 2) return { tone: "amber", label: `Due in ${SLA_DAYS - age}d` };
  return { tone: "green", label: `Due in ${SLA_DAYS - age}d` };
}
