import { describe, expect, it } from "vitest";
import { SAMPLE_CHARTS } from "./sample-charts";
import { seedState } from "./seed-submissions";
import { memberById } from "./seed";

describe("seeded review queue", () => {
  const { gaps, submissions } = seedState();

  it("has pending charts only from groups other than ABC Health Care", () => {
    expect(submissions.length).toBeGreaterThanOrEqual(4);
    for (const s of submissions) expect(memberById(s.memberId)!.providerGroupId).not.toBe("pg-abc");
  });

  it("re-brands each chart and keeps the expected AI result", () => {
    for (const s of submissions) {
      expect(s.documentText).not.toContain("ABC HEALTH CARE");
      expect(s.aiReview.status).toBe(SAMPLE_CHARTS.find((x) => x.id === s.sampleId)!.expected);
      expect(gaps.find((g) => g.id === s.gapId)!.status).toBe("Pending Review");
    }
  });

  it("leaves every ABC Health Care KED/EED gap open for the provider", () => {
    const abc = gaps.filter((g) => g.providerGroupId === "pg-abc" && g.manageable);
    expect(abc.length).toBeGreaterThan(5);
    expect(abc.every((g) => g.status === "Open")).toBe(true);
  });
});
