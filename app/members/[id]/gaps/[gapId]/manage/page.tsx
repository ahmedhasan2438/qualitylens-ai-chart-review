"use client";

import { RoleGuard } from "@/components/qualitylens/role-guard";
import { LinkButton } from "@/components/ui/button";
import { useParams } from "next/navigation";

export default function ManageGapPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <RoleGuard allow={["provider"]}>
      <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Manage care gap</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Chart submission is the next build step.</p>
        <LinkButton href={`/members/${id}`} variant="outline" className="mt-6">
          Back to member
        </LinkButton>
      </div>
    </RoleGuard>
  );
}
