import { describe, expect, it } from "vitest";
import { CARE_YEAR, SETTLEMENT, settle } from "./vbc";

const base = { actual: 9_200_000, qualityMet: true, sharesLosses: false };

describe("settle", () => {
  it("matches the worked example: $800K saved, $400K each, $250K to the plan after fees", () => {
    expect(settle(base)).toEqual({ outcome: "saved", difference: 800_000, team: 400_000, plan: 400_000, planNet: 250_000 });
  });

  it("cuts the team's share when quality goals are missed", () => {
    expect(settle({ ...base, qualityMet: false })).toMatchObject({ team: 200_000, plan: 600_000 });
  });

  it("leaves the whole overspend with the plan when only savings are shared", () => {
    expect(settle({ ...base, actual: 10_600_000 })).toMatchObject({ outcome: "over", team: 0, plan: -600_000, planNet: -750_000 });
  });

  it("makes the team pay part of the overspend when losses are shared", () => {
    expect(settle({ ...base, actual: 10_600_000, sharesLosses: true })).toMatchObject({ team: -300_000, plan: -300_000, planNet: -450_000 });
  });

  it("ignores differences under the minimum, on both sides", () => {
    for (const actual of [9_900_000, 10_000_000, 10_100_000]) {
      expect(settle({ actual, qualityMet: true, sharesLosses: true })).toMatchObject({ outcome: "too-close", team: 0 });
    }
    expect(settle({ ...base, actual: 9_800_000 }).outcome).toBe("saved");
  });

  it("always splits the full difference", () => {
    for (let actual = 8_500_000; actual <= 11_500_000; actual += 50_000)
      for (const qualityMet of [true, false])
        for (const sharesLosses of [true, false]) {
          const r = settle({ actual, qualityMet, sharesLosses });
          expect(r.team + r.plan).toBe(SETTLEMENT.target - actual);
        }
  });
});

it("every step of the care year has both sides' work", () => {
  expect(CARE_YEAR).toHaveLength(8);
  for (const s of CARE_YEAR) {
    expect(s.team.length).toBeGreaterThan(1);
    expect(s.plan.length).toBeGreaterThan(1);
  }
});
