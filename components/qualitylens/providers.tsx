"use client";

import { useDemo, useHydrated } from "@/lib/store";
import { useEffect } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const r = useDemo.persist.rehydrate();
    Promise.resolve(r).then(() => useHydrated.setState({ hydrated: true }));
  }, []);
  return <>{children}</>;
}
