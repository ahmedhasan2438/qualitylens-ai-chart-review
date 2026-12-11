"use client";

import { GapStatusBadge } from "@/components/qualitylens/gap-status";
import { RoleGuard } from "@/components/qualitylens/role-guard";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { MEASURES } from "@/lib/measures";
import { canSeeMember, gapsForMember } from "@/lib/selectors";
import { fullName, groupById, memberById } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import { MEASUREMENT_YEAR, ageOn, formatDate } from "@/lib/utils";
import { ArrowLeft, Building2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function MemberPage() {
  return (
    <RoleGuard allow={["provider"]}>
      <Member />
    </RoleGuard>
  );
}

function Member() {
  const { id } = useParams<{ id: string }>();
  const user = useDemo((s) => s.user);
  const gaps = useDemo((s) => s.gaps);
  const audit = useDemo((s) => s.audit);
  const submissions = useDemo((s) => s.submissions);
  const member = memberById(id);

  if (!member || !canSeeMember(user, member)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Member not found</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          This member isn&apos;t attributed to a provider group you have access to.
        </p>
        <LinkButton href="/dashboard" variant="outline" className="mt-6">
          Back to dashboard
        </LinkButton>
      </div>
    );
  }

  const group = groupById(member.providerGroupId)!;
  const memberGaps = gapsForMember(gaps, member.id).sort(
    (a, b) => Number(b.manageable) - Number(a.manageable) || a.measure.localeCompare(b.measure),
  );
  const gapIds = new Set(memberGaps.map((g) => g.id));
  const events = audit.filter((e) => gapIds.has(e.gapId)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  const latestSubmission = (gapId: string) => submissions.find((x) => x.gapId === gapId);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard" className="inline-flex items-center gap-1 hover:text-teal-700">
          <ArrowLeft className="size-4" aria-hidden /> Quality Dashboard
        </Link>
        <span aria-hidden>/</span>
        <span className="inline-flex items-center gap-1">
          <Building2 className="size-3.5" aria-hidden /> {group.name}
        </span>
        <span aria-hidden>/</span>
        <span className="text-slate-900 dark:text-slate-100">{fullName(member)}</span>
      </nav>

      <Card>
        <CardBody className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h1 className="text-2xl font-semibold tracking-tight">{fullName(member)}</h1>
            <p className="text-sm text-slate-500">Member ID {member.memberId}</p>
          </div>
          <Field label="DOB / Age / Sex" value={`${formatDate(member.dob)} · ${ageOn(member.dob)} · ${member.gender}`} />
          <Field label="Provider group / PCP" value={`${group.name} · ${member.pcp}`} />
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Conditions</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {member.conditions.map((c) => (
                <Badge key={c}>{c}</Badge>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
        <Card>
          <CardHeader>
            <CardTitle>Care gaps · Measurement year {MEASUREMENT_YEAR}</CardTitle>
          </CardHeader>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {memberGaps.map((g) => {
              const info = MEASURES[g.measure];
              const sub = latestSubmission(g.id);
              return (
                <li key={g.id} data-tour={`gap-${g.id}`} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{g.measure}</span>
                      <GapStatusBadge gap={g} />
                    </div>
                    <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">{info.name}</p>
                    {g.status === "Open" && sub?.clinicianDecision?.decision === "Rejected" && (
                      <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                        Last chart rejected by {sub.clinicianDecision.reviewer}: {sub.clinicianDecision.reasonCode}
                        {sub.clinicianDecision.comment && `: ${sub.clinicianDecision.comment.replace(/[.!?]+$/, "")}`}.{" "}
                        <Link href={`/submissions/${sub.id}`} className="underline">
                          View
                        </Link>
                      </p>
                    )}
                    <p className="mt-0.5 text-xs text-slate-500">
                      {g.status === "Open" ? `Due ${formatDate(g.dueDate)}` : `Updated ${formatDate(g.lastUpdated)}`} ·
                      Source: {g.source} ·{" "}
                      <a
                        href={info.source}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 hover:text-teal-700 hover:underline"
                      >
                        NCQA measure <ExternalLink className="size-3" aria-hidden />
                        <span className="sr-only">(opens in new tab)</span>
                      </a>
                    </p>
                  </div>
                  <div className="shrink-0">
                    {g.manageable ? (
                      <LinkButton href={`/members/${member.id}/gaps/${g.id}/manage`} size="sm" data-tour={`manage-${g.id}`}>
                        Manage
                      </LinkButton>
                    ) : sub ? (
                      <LinkButton href={`/submissions/${sub.id}`} size="sm" variant="outline">
                        View submission
                      </LinkButton>
                    ) : g.status === "Open" ? (
                      <span className="text-xs text-slate-500">Closes via claims data</span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardBody>
            <ol className="space-y-4">
              {events.map((e) => (
                <li key={e.id} className="border-l-2 border-slate-200 pl-3 dark:border-slate-700">
                  <p className="text-sm font-medium">{e.action}</p>
                  <p className="text-xs text-slate-500">
                    {formatDate(e.at)} · {e.actor}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{e.detail}</p>
                </li>
              ))}
            </ol>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm">{value}</p>
    </div>
  );
}
