"use client";

import { GapChip } from "@/components/qualitylens/gap-status";
import { RoleGuard } from "@/components/qualitylens/role-guard";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { MEASURES } from "@/lib/measures";
import { gapStats, gapsForMember, gapsInGroup, groupsFor, membersInGroup } from "@/lib/selectors";
import { fullName } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import type { CareGap, MeasureCode } from "@/lib/types";
import { MEASUREMENT_YEAR, ageOn, cn, daysLeftInGapYear } from "@/lib/utils";
import { Building2, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function DashboardPage() {
  return (
    <RoleGuard allow={["provider"]}>
      <Dashboard />
    </RoleGuard>
  );
}

type StatusFilter = "all" | "open" | "pending" | "compliant";

const STATUS_FILTERS: { value: StatusFilter; label: string; match: (g: CareGap) => boolean }[] = [
  { value: "all", label: "All statuses", match: () => true },
  { value: "open", label: "Open, non-compliant", match: (g) => g.status === "Open" },
  { value: "pending", label: "Pending review", match: (g) => g.status === "Pending Review" },
  { value: "compliant", label: "Compliant", match: (g) => g.compliance === "Compliant" },
];

const MEASURE_ORDER: MeasureCode[] = ["KED", "EED", "GSD", "CBP", "BCS", "COL"];

function Dashboard() {
  const user = useDemo((s) => s.user);
  const allGaps = useDemo((s) => s.gaps);
  const groups = groupsFor(user);
  const [groupId, setGroupId] = useState(groups[0]?.id ?? "");
  const [measure, setMeasure] = useState<MeasureCode | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");

  const group = groups.find((g) => g.id === groupId) ?? groups[0];
  const groupGaps = group ? gapsInGroup(allGaps, group.id) : [];
  const members = group ? membersInGroup(group.id) : [];
  const stats = gapStats(groupGaps);

  const statusMatch = STATUS_FILTERS.find((f) => f.value === status)!.match;
  const gapMatches = (g: CareGap) => (measure === "all" || g.measure === measure) && statusMatch(g);
  const filtersActive = measure !== "all" || status !== "all";

  const rows = members
    .filter((m) => fullName(m).toLowerCase().includes(query.toLowerCase()) || m.memberId.includes(query.toUpperCase()))
    .map((m) => ({ member: m, gaps: gapsForMember(groupGaps, m.id) }))
    .filter((r) => !filtersActive || r.gaps.some(gapMatches))
    .sort((a, b) => countOpen(b.gaps) - countOpen(a.gaps));

  if (!group) return <p className="p-8">No provider groups are assigned to this user.</p>;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
      {/* Provider group context */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div data-tour="group-header">
          <p className="text-sm text-slate-500 dark:text-slate-400">Quality Dashboard · Measurement year {MEASUREMENT_YEAR}</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Building2 className="size-6 text-teal-700 dark:text-teal-400" aria-hidden />
            {group.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Provider group · TIN {group.tin} · {group.region} region · {members.length} attributed members
          </p>
        </div>
        <div className="flex items-center gap-3">
          {groups.length > 1 && (
            <label className="text-sm">
              <span className="mr-2 text-slate-600 dark:text-slate-400">Provider group</span>
              <select
                value={group.id}
                onChange={(e) => setGroupId(e.target.value)}
                className="h-9 rounded-md border border-slate-300 bg-white px-2 dark:border-slate-700 dark:bg-slate-900"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="rounded-md bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-900 ring-1 ring-amber-600/30 dark:bg-amber-950 dark:text-amber-300">
            {daysLeftInGapYear()} days left to close {MEASUREMENT_YEAR} gaps
          </span>
        </div>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" data-tour="kpis">
        <Kpi label="Open care gaps" value={stats.open} hint={`of ${stats.total} measure gaps`} />
        <Kpi label="Overall compliance" value={`${Math.round(stats.complianceRate * 100)}%`} hint={`${stats.compliant} compliant`} />
        <Kpi label="Pending clinician review" value={stats.pending} hint="Charts submitted" />
        <Kpi label="Closed via chart review" value={stats.closedByChartReview} hint={`this measurement year`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr] [&>*]:min-w-0">
        {/* Measure performance for this provider group */}
        <Card className="self-start" data-tour="measures">
          <CardHeader>
            <CardTitle>Measures for {group.name}</CardTitle>
          </CardHeader>
          <CardBody className="space-y-1 p-2">
            {MEASURE_ORDER.map((code) => {
              const mg = groupGaps.filter((g) => g.measure === code);
              if (!mg.length) return null;
              const s = gapStats(mg);
              const pct = Math.round(s.complianceRate * 100);
              const active = measure === code;
              return (
                <button
                  key={code}
                  onClick={() => setMeasure(active ? "all" : code)}
                  aria-pressed={active}
                  className={cn(
                    "w-full rounded-lg px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800",
                    active && "bg-teal-50 ring-1 ring-teal-600/40 dark:bg-teal-950",
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold">
                      {code}
                      {(code === "KED" || code === "EED") && (
                        <span className="ml-2 rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-teal-800 dark:bg-teal-900 dark:text-teal-200">
                          AI review
                        </span>
                      )}
                    </span>
                    <span className="text-sm tabular-nums text-slate-600 dark:text-slate-300">
                      {s.compliant}/{s.total} · {pct}%
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{MEASURES[code].name}</p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden>
                    <div className="h-full rounded-full bg-teal-600" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })}
          </CardBody>
        </Card>

        {/* Members under this provider group */}
        <Card>
          <CardHeader className="flex flex-wrap items-center gap-3">
            <CardTitle className="mr-auto">Members and care gaps</CardTitle>
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-slate-400" aria-hidden />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search member or ID"
                aria-label="Search members"
                className="h-9 w-48 rounded-md border border-slate-300 bg-white pr-2 pl-8 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <select
              aria-label="Filter by measure"
              value={measure}
              onChange={(e) => setMeasure(e.target.value as MeasureCode | "all")}
              className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="all">All measures</option>
              {MEASURE_ORDER.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by gap status"
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {STATUS_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </CardHeader>
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-2.5 font-medium">Member</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Age / Sex</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">PCP</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Care gaps</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Open</th>
                  <th scope="col" className="px-5 py-2.5"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map(({ member: m, gaps }) => (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3">
                      <Link href={`/members/${m.id}`} data-tour={`member-link-${m.id}`} className="font-medium text-slate-900 hover:text-teal-700 hover:underline dark:text-slate-100">
                        {fullName(m)}
                      </Link>
                      <div className="text-xs text-slate-500">{m.memberId}</div>
                    </td>
                    <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                      {ageOn(m.dob)} / {m.gender}
                    </td>
                    <td className="px-3 py-3 text-slate-600 dark:text-slate-300">{m.pcp}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {gaps.map((g) => (
                          <span key={g.id} className={cn(filtersActive && !gapMatches(g) && "opacity-35")}>
                            <GapChip gap={g} />
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums">{countOpen(gaps)}</td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/members/${m.id}`}
                        aria-label={`View ${fullName(m)}`}
                        className="inline-flex items-center text-teal-700 hover:underline dark:text-teal-400"
                      >
                        View <ChevronRight className="size-4" aria-hidden />
                      </Link>
                    </td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                      No members in {group.name} match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

const countOpen = (gaps: CareGap[]) => gaps.filter((g) => g.status === "Open").length;

function Kpi({ label, value, hint }: { label: string; value: React.ReactNode; hint: string }) {
  return (
    <Card>
      <CardBody>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      </CardBody>
    </Card>
  );
}
