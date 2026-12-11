"use client";

import { HOME_FOR } from "@/components/qualitylens/app-header";
import { StartTourButton } from "@/components/qualitylens/tour";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { DEMO_USERS } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import type { Role } from "@/lib/types";
import { ArrowRight, ClipboardCheck, Stethoscope } from "lucide-react";
import { useHydrated } from "@/lib/store";
import type { TourPath } from "@/lib/tour";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStartTour } from "@/components/qualitylens/tour";

const PERSONAS: { role: Role; icon: typeof Stethoscope; blurb: string }[] = [
  {
    role: "provider",
    icon: Stethoscope,
    blurb: "Sees the Quality Dashboard for ABC Health Care, opens member care gaps, and submits charts for AI review.",
  },
  {
    role: "clinician",
    icon: ClipboardCheck,
    blurb: "Works the review queue, checks the chart against the AI's evidence, and accepts or rejects it to close the gap.",
  },
];

/** The landing page's "Start the guided demo" links here with ?tour=accept|reject. */
function TourFromLink() {
  const params = useSearchParams();
  const hydrated = useHydrated((s) => s.hydrated);
  const start = useStartTour();
  const started = useRef(false);
  useEffect(() => {
    const path = params.get("tour");
    if (!hydrated || started.current || (path !== "accept" && path !== "reject")) return;
    started.current = true;
    start(path as TourPath);
  }, [hydrated, params, start]);
  return null;
}

export default function LoginPage() {
  const login = useDemo((s) => s.login);
  const router = useRouter();
  const [username, setUsername] = useState(DEMO_USERS.provider.username);
  const [password, setPassword] = useState("demo");
  const [error, setError] = useState("");

  const go = (role: Role) => {
    login(role);
    router.push(HOME_FOR[role]);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const match = (Object.keys(DEMO_USERS) as Role[]).find(
      (r) => DEMO_USERS[r].username === username.trim().toLowerCase(),
    );
    if (!match) {
      setError(`Unknown demo user. Try "${DEMO_USERS.provider.username}" or "${DEMO_USERS.clinician.username}".`);
      return;
    }
    if (!password) {
      setError("Enter any password. This is a demo.");
      return;
    }
    go(match);
  };

  return (
    <div className="mx-auto grid w-full max-w-5xl flex-1 gap-8 px-4 py-12 md:grid-cols-[1.3fr_1fr]">
      <TourFromLink />
      <section aria-labelledby="personas-heading">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in to QualityLens</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Pick a demo persona. You can switch between them at any time from the header to follow a chart from submission
          to clinician decision.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-teal-50 px-4 py-3 text-sm text-teal-900 dark:bg-teal-950 dark:text-teal-200">
          <span className="flex-1">First time here? A guided tour walks you through one chart from submission to closed gap.</span>
          <StartTourButton size="sm">Start guided demo</StartTourButton>
        </div>
        <h2 id="personas-heading" className="sr-only">
          Demo personas
        </h2>
        <div className="mt-6 grid gap-4">
          {PERSONAS.map(({ role, icon: Icon, blurb }) => {
            const u = DEMO_USERS[role];
            return (
              <button
                key={role}
                data-tour={`persona-${role}`}
                onClick={() => go(role)}
                className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-teal-600 hover:shadow dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{u.name}</span>
                  <span className="block text-sm text-slate-500 dark:text-slate-400">
                    {u.title} · {u.org}
                  </span>
                  <span className="mt-2 block text-sm text-slate-700 dark:text-slate-300">{blurb}</span>
                </span>
                <ArrowRight className="mt-1 size-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700" aria-hidden />
              </button>
            );
          })}
        </div>
      </section>

      <Card className="self-start">
        <CardBody>
          <h2 className="font-semibold">Or sign in with a username</h2>
          <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="username" className="block text-sm font-medium">
                Username
              </label>
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="off"
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="off"
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <p className="mt-1 text-xs text-slate-500">Demo only: any password works. Nothing is sent anywhere.</p>
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>
          <p className="mt-4 text-xs text-slate-500">
            Demo users: <code>{DEMO_USERS.provider.username}</code> (provider), <code>{DEMO_USERS.clinician.username}</code>{" "}
            (clinician)
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
