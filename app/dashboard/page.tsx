"use client";

import { RoleGuard } from "@/components/qualitylens/role-guard";
import { useDemo } from "@/lib/store";

export default function DashboardPage() {
  return (
    <RoleGuard allow={["provider"]}>
      <Placeholder />
    </RoleGuard>
  );
}

function Placeholder() {
  const gaps = useDemo((s) => s.gaps);
  const user = useDemo((s) => s.user);
  const open = gaps.filter((g) => g.status === "Open").length;
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Quality Dashboard</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Signed in as {user?.name}. {gaps.length} care gaps loaded, {open} open. Full dashboard comes in Phase 2.
      </p>
    </div>
  );
}
