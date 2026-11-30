"use client";

import { HOME_FOR } from "@/components/qualitylens/app-header";
import { Button } from "@/components/ui/button";
import { useDemo, useHydrated } from "@/lib/store";
import { TOUR_PATHS, useTour, type TourAction, type TourPath } from "@/lib/tour";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Compass, MousePointerClick, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const PATH_NAMES: Record<TourPath, string> = { accept: "Accepted chart", reject: "Rejected chart" };

/** Starts a tour from a clean, predictable demo state. */
export function useStartTour() {
  const router = useRouter();
  return (path: TourPath) => {
    const demo = useDemo.getState();
    if (path === "accept") {
      demo.resetDemo();
      demo.logout();
      router.push("/login");
    } else {
      if (!demo.gaps.find((g) => g.id === "g-jane-eed")?.manageable) demo.resetDemo();
      demo.login("provider");
      router.push("/dashboard");
    }
    useTour.getState().begin(path);
  };
}

export function StartTourButton({
  path = "accept",
  size = "lg",
  className,
  children,
}: {
  path?: TourPath;
  size?: "sm" | "md" | "lg";
  className?: string;
  children?: React.ReactNode;
}) {
  const start = useStartTour();
  return (
    <Button onClick={() => start(path)} className={className} size={size}>
      <Compass className="size-4" aria-hidden /> {children ?? "Start guided demo"}
    </Button>
  );
}

const roleForHref = (href: string): Role | undefined =>
  href.startsWith("/review") ? "clinician" : href.startsWith("/dashboard") || href.startsWith("/members") ? "provider" : undefined;

const targetEl = (t: string) => document.querySelector<HTMLElement>(`[data-tour="${t}"]`);

export function TourOverlay() {
  const hydrated = useHydrated((s) => s.hydrated);
  const { active, path, index, next, back, end } = useTour();
  const pathname = usePathname();
  const router = useRouter();
  const start = useStartTour();
  const steps = TOUR_PATHS[path];
  const step = active ? steps[index] : undefined;
  const onRoute = !!step && step.route.test(pathname);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [offRouteLong, setOffRouteLong] = useState(false);
  // Step aside while a modal (like the AI review progress) is open.
  const [modalOpen, setModalOpen] = useState(false);

  // Follow the target element (it can move as content loads or the page scrolls).
  useEffect(() => {
    if (!step || !onRoute) return;
    let scrolled = false;
    const tick = () => {
      setModalOpen(!!document.querySelector('[aria-modal="true"]'));
      const el = targetEl(step.target);
      if (!el) return setRect(null);
      if (!scrolled) {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        scrolled = true;
      }
      const r = el.getBoundingClientRect();
      setRect((p) =>
        p && p.top === r.top && p.left === r.left && p.width === r.width && p.height === r.height
          ? p
          : { top: r.top, left: r.left, width: r.width, height: r.height },
      );
    };
    const first = setTimeout(tick, 60);
    const t = setInterval(tick, 120);
    return () => {
      clearTimeout(first);
      clearInterval(t);
      setRect(null);
    };
  }, [step, onRoute]);

  // Click-to-advance: clicking the highlighted element moves the tour on.
  useEffect(() => {
    if (!step || !onRoute || step.advance !== "click") return;
    const onClick = (e: MouseEvent) => {
      const el = targetEl(step.target);
      if (el && el.contains(e.target as Node)) setTimeout(() => useTour.getState().next(), 0);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [step, onRoute]);

  // If the visitor reached the next step's page some other way, move on with them.
  useEffect(() => {
    if (step && !onRoute && step.advance === "click" && steps[index + 1]?.route.test(pathname)) next();
  }, [pathname, step, onRoute, steps, index, next]);

  // Route-to-advance (e.g., submitting the chart lands on the submission page).
  useEffect(() => {
    if (step && typeof step.advance === "object" && "route" in step.advance && step.advance.route.test(pathname)) next();
  }, [pathname, step, next]);

  // State-to-advance (e.g., the clinician closed the gap).
  useEffect(() => {
    if (!step || typeof step.advance !== "object" || !("when" in step.advance)) return;
    const when = step.advance.when;
    let done = false;
    const check = (s: ReturnType<typeof useDemo.getState>) => {
      if (!done && when(s)) {
        done = true;
        next();
      }
    };
    check(useDemo.getState());
    return useDemo.subscribe(check);
  }, [step, next]);

  // Only show "paused" if the visitor has really left the path (not mid-navigation).
  useEffect(() => {
    if (!step || onRoute) return;
    const t = setTimeout(() => setOffRouteLong(true), 900);
    return () => {
      clearTimeout(t);
      setOffRouteLong(false);
    };
  }, [step, onRoute]);

  if (!hydrated || !step || modalOpen) return null;

  const run = (a: TourAction) => {
    if (a.kind === "login") {
      useDemo.getState().login(a.role);
      next();
      router.push(a.href);
    } else if (a.kind === "start") start(a.path);
    else if (a.kind === "href") {
      if (a.end) end();
      router.push(a.href);
    } else end();
  };

  if (!onRoute) {
    if (!offRouteLong) return null;
    return (
      <div className="fixed right-4 bottom-4 z-40 w-[min(320px,calc(100vw-2rem))] rounded-xl border border-teal-300 bg-white p-4 shadow-xl dark:border-teal-800 dark:bg-slate-900" role="dialog" aria-label="Guided tour paused">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Compass className="size-4 text-teal-700" aria-hidden /> Guided tour paused
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">You&apos;ve left the tour path. Pick up where you left off?</p>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            onClick={() => {
              const role = roleForHref(step.href);
              if (role && useDemo.getState().user?.role !== role) {
                // Switching persona redirects to its home page first; then continue to the step's page.
                useDemo.getState().login(role);
                router.push(HOME_FOR[role]);
                setTimeout(() => router.push(step.href), 600);
              } else router.push(step.href);
            }}
          >
            Resume tour
          </Button>
          <Button size="sm" variant="ghost" onClick={end}>
            End tour
          </Button>
        </div>
      </div>
    );
  }

  const vw = typeof window === "undefined" ? 1280 : window.innerWidth;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const popW = Math.min(340, vw - 24);
  const pad = 6;
  const docked = !rect || rect.height > vh * 0.5 || vw < 640;
  let popStyle: React.CSSProperties;
  if (docked) {
    popStyle = { right: 16, bottom: 16, width: popW };
  } else {
    const below = rect.top + rect.height + 230 < vh;
    const left = Math.min(Math.max(12, rect.left), vw - popW - 12);
    popStyle = below
      ? { top: rect.top + rect.height + pad + 10, left, width: popW }
      : { top: rect.top - pad - 10, left, width: popW, transform: "translateY(-100%)" };
  }
  const prev = steps[index - 1];
  const canBack = index > 0 && prev.advance === "next" && !prev.actions && prev.route.test(pathname);
  const hint =
    step.advance === "click"
      ? "Click the highlighted item to continue."
      : typeof step.advance === "object"
        ? "route" in step.advance
          ? "Submit to continue."
          : "Complete the decision to continue."
        : null;

  return (
    <>
      {rect && (
        <div
          aria-hidden
          className="pointer-events-none fixed z-40 rounded-xl ring-2 ring-teal-400 transition-all duration-200"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(2, 6, 23, 0.45)",
          }}
        />
      )}
      <div
        role="dialog"
        aria-labelledby="tour-title"
        className={cn("fixed z-50 rounded-xl border border-teal-300 bg-white p-4 shadow-2xl dark:border-teal-700 dark:bg-slate-900")}
        style={popStyle}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Guided demo · {PATH_NAMES[path]} · {index + 1}/{steps.length}
          </p>
          <button onClick={end} aria-label="End guided tour" className="-mt-1 -mr-1 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800">
            <X className="size-4" />
          </button>
        </div>
        <h2 id="tour-title" className="mt-1 font-semibold">
          {step.title}
        </h2>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{step.body}</p>
        {hint && !step.actions && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400">
            <MousePointerClick className="size-3.5" aria-hidden /> {hint}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {canBack && (
            <Button size="sm" variant="ghost" onClick={back}>
              Back
            </Button>
          )}
          <span className="ml-auto" />
          {step.actions
            ? step.actions.map((a, i) => (
                <Button key={a.label} size="sm" variant={i === 0 ? "primary" : "outline"} onClick={() => run(a)}>
                  {a.label}
                </Button>
              ))
            : step.advance === "next" && (
                <Button size="sm" onClick={next}>
                  Next
                </Button>
              )}
        </div>
      </div>
    </>
  );
}
