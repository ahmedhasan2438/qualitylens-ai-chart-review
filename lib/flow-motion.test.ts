import { describe, expect, it } from "vitest";
import { ECOSYSTEM_FLOW, flowKeyframes, STARS_FLOW, USUAL_FLOW, VALUE_FLOW } from "./flow-motion";

describe("flow timelines", () => {
  it("keeps every track in order within one loop", () => {
    for (const track of [...USUAL_FLOW, ...VALUE_FLOW, ...ECOSYSTEM_FLOW, ...STARS_FLOW]) {
      const offsets = flowKeyframes(track).map((k) => k.offset as number);
      expect(offsets, track.part).toEqual([...offsets].sort((a, b) => a - b));
      expect(offsets.at(-1)).toBe(1);
    }
  });

  it("holds what arrives and hides what leaves", () => {
    const held = flowKeyframes({ part: "a", start: 0.1, end: 0.2, from: { opacity: 0 }, to: {} });
    const gone = flowKeyframes({ part: "a", start: 0.1, end: 0.2, from: { opacity: 1 }, to: {}, leaves: true });
    expect(held[4]).toMatchObject({ opacity: 1, offset: 0.94 });
    expect(gone[0]).toMatchObject({ opacity: 0 });
    expect(gone[4]).toMatchObject({ opacity: 0 });
  });
});
