"use client";

import { useDemo, useHydrated } from "@/lib/store";
import type { Role } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { HOME_FOR } from "./app-header";

/** Client-side gate: demo state lives in localStorage, so routing by role happens here. */
export function RoleGuard({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const hydrated = useHydrated((s) => s.hydrated);
  const user = useDemo((s) => s.user);
  const router = useRouter();

  const ok = hydrated && user && allow.includes(user.role);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.replace("/login");
    else if (!allow.includes(user.role)) router.replace(HOME_FOR[user.role]);
  }, [hydrated, user, allow, router]);

  if (!ok) {
    return (
      <div className="grid flex-1 place-items-center py-24 text-slate-500" role="status">
        <Loader2 className="size-6 animate-spin" aria-label="Loading" />
      </div>
    );
  }
  return <>{children}</>;
}
