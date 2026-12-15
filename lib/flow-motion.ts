/** Timelines for the animated diagrams on /value-based-care. Times are fractions of one loop. */

export const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
export const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

/** Exact quadratics: a steady sideways move plus these follows an SVG Q curve. */
const QUAD_OUT = "cubic-bezier(0.333, 0.667, 0.667, 1)";
const QUAD_IN = "cubic-bezier(0.333, 0, 0.667, 0.333)";

export interface FlowTrack {
  /** Matches data-flow in the markup. */
  part: string;
  start: number;
  end: number;
  from: Keyframe;
  to: Keyframe;
  easing?: string;
  /** Leaves once it arrives, such as a dot that has delivered its message. */
  leaves?: boolean;
  /** Goes back to where it started, as the second half of an arc. */
  then?: { end: number; easing: string };
}

const RESET = 0.94;

/** Wait, move, hold, then fade before the loop starts again. */
export function flowKeyframes({ start, end, from, to, easing = EASE_OUT, leaves, then }: FlowTrack): Keyframe[] {
  if (then)
    return [
      { ...from, offset: 0 },
      { ...from, offset: start, easing },
      { ...to, offset: end, easing: then.easing },
      { ...from, offset: then.end },
      { ...from, offset: 1 },
    ];
  const shown = { opacity: 1, ...to };
  const hidden = { ...to, opacity: 0 };
  const waiting = leaves ? { ...from, opacity: 0 } : from;
  return [
    { ...waiting, offset: 0 },
    { ...waiting, offset: start },
    { ...from, offset: start, easing },
    ...(leaves
      ? [
          { ...shown, offset: end },
          { ...hidden, offset: Math.min(end + 0.02, 1) },
        ]
      : [
          { ...shown, offset: end },
          { ...shown, offset: RESET, easing: "ease" },
        ]),
    { ...hidden, offset: 1 },
  ];
}

const draw = (part: string, start: number, end: number): FlowTrack => ({
  part,
  start,
  end,
  from: { strokeDashoffset: "1", opacity: 1 },
  to: { strokeDashoffset: "0" },
  easing: EASE_IN_OUT,
});
const pop = (part: string, start: number): FlowTrack => ({
  part,
  start,
  end: start + 0.07,
  from: { transform: "scale(0.9)", opacity: 0 },
  to: { transform: "scale(1)" },
});
const travel = (part: string, start: number, end: number, by: string): FlowTrack => ({
  part,
  start,
  end,
  from: { transform: "translate(0px, 0px)", opacity: 1 },
  to: { transform: by },
  easing: EASE_IN_OUT,
  leaves: true,
});

/** Every service drops another coin on the bill. */
export const USUAL_FLOW: FlowTrack[] = [0.06, 0.28, 0.5].map((start, i) => ({
  part: `coin-${i + 1}`,
  start,
  end: start + 0.13,
  from: { transform: "translateY(-52px)", opacity: 0 },
  to: { transform: "translateY(0px)" },
}));

/** Care reaches the patient, the patient does well, and the reward comes back to the care team. */
export const VALUE_FLOW: FlowTrack[] = [
  travel("care", 0.04, 0.17, "translate(39px, 0px)"),
  pop("heart", 0.17),
  travel("result", 0.3, 0.43, "translate(39px, 0px)"),
  pop("reward", 0.43),
  // Constant speed across and a quadratic fall and rise trace the drawn curve exactly.
  { ...travel("back-x", 0.54, 0.8, "translateX(-216px)"), easing: "linear", from: { transform: "translateX(0px)", opacity: 1 } },
  { part: "back-y", start: 0.54, end: 0.67, from: { transform: "translateY(0px)" }, to: { transform: "translateY(39px)" }, easing: QUAD_OUT, then: { end: 0.8, easing: QUAD_IN } },
];

export const SAVINGS_FLOW: FlowTrack[] = [
  draw("cost", 0.04, 0.2),
  pop("gap", 0.2),
  draw("quality", 0.32, 0.48),
  pop("check", 0.48),
  { ...travel("to-team", 0.62, 0.76, "translateX(-64px)"), from: { transform: "translateX(0px)", opacity: 1 } },
  { ...travel("to-payer", 0.62, 0.76, "translateX(64px)"), from: { transform: "translateX(0px)", opacity: 1 } },
  pop("team-coin", 0.76),
  pop("payer-coin", 0.76),
];

/** The payer's four steps light up in order. */
export const PAYER_FLOW: FlowTrack[] = [
  pop("step-1", 0.03),
  pop("step-2", 0.25),
  pop("step-3", 0.47),
  pop("step-4", 0.69),
  ...[0.1, 0.32, 0.54].map((start, i): FlowTrack => ({
    part: `line-${i + 1}`,
    start,
    end: start + 0.15,
    from: { transform: "scale(0)", opacity: 1 },
    to: { transform: "scale(1)" },
    easing: EASE_IN_OUT,
  })),
];
