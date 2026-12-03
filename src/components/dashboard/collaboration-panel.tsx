import { GitMerge, GitPullRequest, MessageSquare, Users } from "lucide-react";

import { AnimatedBar, Reveal } from "@/components/shared/motion";
import { SourceBadge } from "@/components/shared/source-badge";
import { formatNumber } from "@/lib/format";
import { formatPercent } from "@/lib/utils";
import type { WrappedData } from "@/lib/analytics/types";

function Row({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof GitPullRequest;
  label: string;
  value: number | null;
  hint: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl px-2 py-3.5 transition-colors duration-200 hover:bg-white/[0.03]">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex rounded-lg border border-border-strong bg-surface-2 p-1.5">
          <Icon className="size-3.5 text-accent-2" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="mt-0.5 text-xs text-muted-2">{hint}</p>
        </div>
      </div>
      <p className="shrink-0 text-lg font-semibold tabular-nums">
        {value === null ? <span className="text-muted-2">—</span> : formatNumber(value)}
      </p>
    </div>
  );
}

export function CollaborationPanel({ data }: { data: WrappedData }) {
  const { collaboration, activity } = data;

  return (
    <section aria-label="Collaboration statistics">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Collaboration</h2>
        <SourceBadge
          source="direct"
          method="PR/issue totals from GitHub search; review contributions from the contribution graph."
        />
      </div>

      <Reveal className="glass mt-4 rounded-2xl p-5">
        <div className="divide-y divide-border">
          <Row
            icon={GitPullRequest}
            label="Pull requests opened"
            value={collaboration.prsCreated}
            hint="author:<you> type:pr created:<period>"
          />
          <Row
            icon={GitMerge}
            label="Pull requests merged"
            value={collaboration.prsMerged}
            hint="PRs authored by you that were merged during the period"
          />
          <Row
            icon={GitPullRequest}
            label="Pull requests closed"
            value={collaboration.prsClosed}
            hint="Includes merged pull requests"
          />
          <Row
            icon={Users}
            label="Code reviews submitted"
            value={activity.reviews}
            hint="Review contributions counted by GitHub"
          />
          <Row
            icon={MessageSquare}
            label="Issues opened"
            value={collaboration.issuesOpened}
            hint="author:<you> type:issue created:<period>"
          />
          <Row
            icon={MessageSquare}
            label="Issues closed"
            value={collaboration.issuesClosed}
            hint="author:<you> type:issue closed:<period>"
          />
        </div>

        {collaboration.mergeRate !== null ? (
          <div className="mt-5 rounded-2xl border border-border bg-surface-2/50 p-4">
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Merge rate of the pull requests you opened
              </p>
              <p className="text-xl font-semibold tabular-nums text-gradient">
                {formatPercent(collaboration.mergeRate, 0)}
              </p>
            </div>
            <div className="mt-2.5">
              <AnimatedBar
                percent={Math.min(100, collaboration.mergeRate * 100)}
                trackClassName="h-2"
              />
            </div>
            <p className="mt-2 text-xs text-muted-2">
              {formatNumber(collaboration.prsCreatedMerged)} of{" "}
              {formatNumber(collaboration.prsCreated)} pull requests created in this period have
              been merged. Derived: merged ÷ created.
            </p>
          </div>
        ) : null}
      </Reveal>
    </section>
  );
}
