"use client";

import { useDemo, useHydrated } from "@/lib/store";
import { DEMO_USERS } from "@/lib/seed";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Activity, LogOut, RotateCcw } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";

const NAV: Record<Role | "public", { href: string; label: string }[]> = {
  public: [
    { href: "/samples", label: "Sample charts" },
    { href: "/how-it-works", label: "How it works" },
    { href: "/value-based-care", label: "Value-based care" },
  ],
  provider: [
    { href: "/dashboard", label: "Quality Dashboard" },
    { href: "/samples", label: "Sample charts" },
    { href: "/how-it-works", label: "How it works" },
    { href: "/value-based-care", label: "Value-based care" },
  ],
  clinician: [
    { href: "/review", label: "Review Queue" },
    { href: "/how-it-works", label: "How it works" },
    { href: "/value-based-care", label: "Value-based care" },
  ],
};

export const HOME_FOR: Record<Role, string> = { provider: "/dashboard", clinician: "/review" };

export function AppHeader() {
  const hydrated = useHydrated((s) => s.hydrated);
  const user = useDemo((s) => s.user);
  const login = useDemo((s) => s.login);
  const logout = useDemo((s) => s.logout);
  const resetDemo = useDemo((s) => s.resetDemo);
  const router = useRouter();
  const pathname = usePathname();

  const nav = NAV[hydrated && user ? user.role : "public"];

  const switchRole = (role: Role) => {
    login(role);
    router.push(HOME_FOR[role]);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="grid size-7 place-items-center rounded-md bg-teal-700 text-white">
            <Activity className="size-4" aria-hidden />
          </span>
          QualityLens
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                pathname.startsWith(n.href) && "bg-slate-100 font-medium text-slate-900 dark:bg-slate-800 dark:text-white",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
          {hydrated && user ? (
            <>
              <label className="sr-only" htmlFor="role-switcher">
                Switch demo persona
              </label>
              <select
                id="role-switcher"
                value={user.role}
                onChange={(e) => switchRole(e.target.value as Role)}
                className="h-9 w-32 min-w-0 shrink rounded-md border border-slate-300 bg-white px-2 text-sm sm:w-auto dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="provider">
                  {DEMO_USERS.provider.name}: Provider
                </option>
                <option value="clinician">
                  {DEMO_USERS.clinician.name}: Clinician
                </option>
              </select>
              <button
                onClick={() => {
                  if (confirm("Reset all demo data to the starting state?")) resetDemo();
                }}
                aria-label="Reset demo data"
                title="Reset demo data"
                className="hidden rounded-md p-2 sm:inline-flex text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="size-4" />
              </button>
              <button
                onClick={() => {
                  logout();
                  router.push("/login");
                }}
                aria-label="Sign out"
                title="Sign out"
                className="shrink-0 rounded-md p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <LogOut className="size-4" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
            >
              Sign in
            </Link>
          )}
          <ThemeToggle />
        </div>
      </div>
      <nav aria-label="Main (mobile)" className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5 xl:hidden dark:border-slate-800">
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "shrink-0 rounded-md px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300",
              pathname.startsWith(n.href) && "bg-slate-100 font-medium text-slate-900 dark:bg-slate-800 dark:text-white",
            )}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
