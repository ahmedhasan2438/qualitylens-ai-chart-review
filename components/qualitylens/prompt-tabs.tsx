"use client";

import { PROMPT_VERSIONS, eedPrompt, kedPrompt } from "@/lib/ai/prompts";
import { MEASUREMENT_YEAR, cn } from "@/lib/utils";
import { useState } from "react";

export function PromptTabs() {
  const [tab, setTab] = useState<"KED" | "EED">("KED");
  const text = tab === "KED" ? kedPrompt(MEASUREMENT_YEAR) : eedPrompt(MEASUREMENT_YEAR);
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2 dark:border-slate-800">
        <div role="tablist" aria-label="Prompt" className="flex gap-1">
          {(["KED", "EED"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-md px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                tab === t && "bg-teal-700 text-white hover:bg-teal-700 dark:text-white dark:hover:bg-teal-700",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <span className="ml-auto font-mono text-xs text-slate-500">{PROMPT_VERSIONS[tab]}</span>
      </div>
      <pre role="tabpanel" className="max-h-96 overflow-auto p-4 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap">
        {text}
      </pre>
    </div>
  );
}
