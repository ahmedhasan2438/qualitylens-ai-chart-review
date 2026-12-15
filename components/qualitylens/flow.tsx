"use client";

import { cn } from "@/lib/utils";
import { flowKeyframes, type FlowTrack } from "@/lib/flow-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { create } from "zustand";

/** One switch for every flow on the page. Null until the visitor chooses. */
const useFlowChoice = create<{ choice: boolean | null; set: (on: boolean) => void }>()((set) => ({
  choice: null,
  set: (on) => set({ choice: on }),
}));

const REDUCED = "(prefers-reduced-motion: reduce)";
function watchReduced(notify: () => void) {
  const query = matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function usePlaying() {
  const reduced = useSyncExternalStore(watchReduced, () => matchMedia(REDUCED).matches, () => false);
  const { choice, set } = useFlowChoice();
  return [choice ?? !reduced, set] as const;
}

/** Loops its tracks while on screen. The markup is the finished picture, so it reads without motion or JavaScript. */
export function Flow({ tracks, duration, className, children }: { tracks: FlowTrack[]; duration: number; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);
  const [playing] = usePlaying();

  useEffect(
    () => () => {
      animations.current.forEach((a) => a.cancel());
      animations.current = [];
    },
    [],
  );

  useEffect(() => {
    const el = root.current;
    if (!el || !playing) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return animations.current.forEach((a) => a.pause());
        if (!animations.current.length) {
          animations.current = tracks.flatMap((track) =>
            [...el.querySelectorAll(`[data-flow="${track.part}"]`)].map((part) => {
              const animation = part.animate(flowKeyframes(track), { duration, iterations: Infinity });
              // Join just before the loop resets, so the finished picture fades into the first step.
              animation.currentTime = duration * 0.93;
              return animation;
            }),
          );
        }
        animations.current.forEach((a) => a.play());
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      animations.current.forEach((a) => a.pause());
    };
  }, [playing, tracks, duration]);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}

export function FlowToggle({ className }: { className?: string }) {
  const [playing, set] = usePlaying();
  const Icon = playing ? Pause : Play;
  return (
    <button
      type="button"
      onClick={() => set(!playing)}
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-current/30 px-4 font-medium transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100",
        className,
      )}
    >
      <Icon className="size-4" aria-hidden />
      {playing ? "Pause animations" : "Play animations"}
    </button>
  );
}
