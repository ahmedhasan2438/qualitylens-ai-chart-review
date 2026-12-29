import { describe, expect, it } from "vitest";
import { hedisRate, JOURNEY } from "./vbc";

describe("value-based care content", () => {
  it("only moves John's care gap forward, and closes it at the quality check", () => {
    const order = ["Not checked yet", "Open", "Test done, not confirmed", "Closed"];
    const states = JOURNEY.map((s) => order.indexOf(s.gap));
    expect(states).toEqual([...states].sort());
    expect(JOURNEY.find((s) => s.gap === "Closed")?.title).toBe("Quality check");
  });

  it("works out the example rate", () => {
    expect(hedisRate(800)).toBe(80);
    expect(hedisRate(0)).toBe(0);
  });
});
