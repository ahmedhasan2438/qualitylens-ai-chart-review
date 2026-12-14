import { describe, expect, it } from "vitest";
import { ACTORS, directionOn, FLOWS, LINKS, type ActorId } from "./vbc-map";

describe("ecosystem map", () => {
  it("draws a link for every step of every flow", () => {
    for (const flow of FLOWS) {
      const drawn = LINKS.filter((l) => directionOn(flow, l));
      expect(drawn, flow.id).toHaveLength(flow.steps.length);
    }
  });

  it("connects everyone to someone", () => {
    const linked = new Set<ActorId>(LINKS.flat());
    expect([...linked].sort()).toEqual(Object.keys(ACTORS).sort());
  });

  it("reads direction from the link's first actor", () => {
    const [money, data] = FLOWS;
    expect(directionOn(money, ["plan", "team"])).toBe("forward");
    expect(directionOn(data, ["funders", "plan"])).toBe("back");
    expect(directionOn(data, ["plan", "team"])).toBe("both");
    expect(directionOn(money, ["team", "patient"])).toBeNull();
  });
});
