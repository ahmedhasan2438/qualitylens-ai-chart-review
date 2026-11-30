"use client";

import { RoleGuard } from "@/components/qualitylens/role-guard";
import { useDemo } from "@/lib/store";

export default function ReviewQueuePage() {
  return (
    <RoleGuard allow={["clinician"]}>
      <Placeholder />
    </RoleGuard>
  );
}

function Placeholder() {
  const pending = useDemo((s) => s.submissions.filter((x) => !x.clinicianDecision).length);
  const user = useDemo((s) => s.user);
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Review Queue</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Signed in as {user?.name}. {pending} submissions awaiting review. Full queue comes in Phase 4.
      </p>
    </div>
  );
}
