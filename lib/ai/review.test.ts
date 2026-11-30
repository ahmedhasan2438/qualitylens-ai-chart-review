import { describe, expect, it } from "vitest";
import { SAMPLE_CHARTS, fillSample } from "@/lib/sample-charts";
import { CONFIDENCE_FLOOR, simulatedReview } from "./review";

describe("simulated AI review: sample chart scenarios", () => {
  for (const s of SAMPLE_CHARTS) {
    it(`${s.id} (${s.measure}: ${s.title}) → ${s.expected}`, () => {
      const chart = fillSample(s, "Test Patient", "01/01/1960");
      const r = simulatedReview(s.measure, chart, 2026);
      expect(r.status).toBe(s.expected);
      // Every evidence quote must appear verbatim in the chart (needed for highlighting).
      for (const e of r.evidence) expect(chart).toContain(e.quote);
      if (r.status === "Met") {
        expect(r.confidence).toBeGreaterThanOrEqual(CONFIDENCE_FLOOR);
        expect(r.missingElements).toEqual([]);
        expect(r.ruleChecks.every((c) => c.passed)).toBe(true);
      }
    });
  }

  it("K1 cites both eGFR and uACR", () => {
    const s = SAMPLE_CHARTS.find((x) => x.id === "K1")!;
    const r = simulatedReview("KED", fillSample(s, "A", "01/01/1960"), 2026);
    expect(r.evidence.map((e) => e.element)).toEqual(["eGFR", "uACR"]);
  });

  it("ignores the DOB when checking dates", () => {
    const s = SAMPLE_CHARTS.find((x) => x.id === "E1")!;
    const r = simulatedReview("EED", fillSample(s, "A", "02/02/2026"), 2026);
    expect(r.examDate).toBe("2026-08-15");
  });

  it("an empty chart is Not Met", () => {
    expect(simulatedReview("KED", "Follow-up visit. Doing well.", 2026).status).toBe("Not Met");
    expect(simulatedReview("EED", "Follow-up visit. Doing well.", 2026).status).toBe("Not Met");
  });

  it("refuses measures without AI review", () => {
    expect(() => simulatedReview("CBP", "x", 2026)).toThrow();
  });
});
