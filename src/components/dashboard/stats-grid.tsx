import type { LucideIcon } from "lucide-react";
import {
  CircleDot,
  GitCommitHorizontal,
  GitPullRequest,
  MessageSquare,
  Sparkles,
  Star,
  Users,
} from "lucide-react";

import { AnimatedCounter } from "@/components/shared/animated-counter";
import { LiftCard, StaggerChild, StaggerGroup } from "@/components/shared/motion";
import { SourceBadge } from "@/components/shared/source-badge";
import type { MetricSource, WrappedData } from "@/lib/analytics/types";

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  source,
  method,
  suffix,
}: {
  label: string;
  value: number | null;
  icon: LucideIcon;
  accent: string;
  source: MetricSource;
  method: string;
  suffix?: string;
}) {
  return (
    <StaggerChild y={18} className="h-full">
      <LiftCard
        hoverY={-4}
        className="glass h-full rounded-2xl transition-colors duration-200 hover:border-white/25"
      >
        <article className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex rounded-xl border border-border-strong bg-surface-2 p-2 transition-transform duration-300 group-hover:scale-110 ${accent}`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <h3 className="text-xs font-medium uppercase tracking-wider text-muted">{label}</h3>
            </div>
            <SourceBadge source={source} method={method} />
          </div>
          <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight">
            {value === null ? (
              <span className="text-muted-2" title="Unavailable at fetch time">
                —
              </span>
            ) : (
              <AnimatedCounter value={value} format="number" />
            )}
            {suffix ? <span className="ml-1.5 text-sm font-normal text-muted">{suffix}</span> : null}
          </p>
        </article>
      </LiftCard>
    </StaggerChild>
  );
}

export function StatsGrid({ data }: { data: WrappedData }) {
  const { activity, collaboration, stars, profile } = data;

  return (
    <section aria-label="Contribution statistics">
      <StaggerGroup
        staggerDelay={0.04}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <StatCard
          label="Total contributions"
          value={activity.totalContributions}
          icon={CircleDot}
          accent="text-accent-2"
          source="direct"
          method="GitHub GraphQL contributionCalendar total for the selected period."
        />
        <StatCard
          label="Commits"
          value={activity.commits}
          icon={GitCommitHorizontal}
          accent="text-green"
          source="direct"
          method="GitHub GraphQL totalCommitContributions — mirrors your contribution graph."
        />
        <StatCard
          label="Pull requests opened"
          value={collaboration.prsCreated}
          icon={GitPullRequest}
          accent="text-accent"
          source="direct"
          method="GitHub search: author:<you> type:pr created:<period> — exact match count."
        />
        <StatCard
          label="Pull requests merged"
          value={collaboration.prsMerged}
          icon={GitPullRequest}
          accent="text-green"
          source="direct"
          method="GitHub search: author:<you> type:pr merged:<period> — exact match count."
        />
        <StatCard
          label="Pull requests closed"
          value={collaboration.prsClosed}
          icon={GitPullRequest}
          accent="text-pink"
          source="direct"
          method="GitHub search: author:<you> type:pr closed:<period> (includes merged PRs)."
        />
        <StatCard
          label="Issues opened"
          value={collaboration.issuesOpened}
          icon={MessageSquare}
          accent="text-amber"
          source="direct"
          method="GitHub search: author:<you> type:issue created:<period>."
        />
        <StatCard
          label="Issues closed"
          value={collaboration.issuesClosed}
          icon={MessageSquare}
          accent="text-accent-2"
          source="direct"
          method="GitHub search: author:<you> type:issue closed:<period>."
        />
        <StatCard
          label="Code reviews"
          value={activity.reviews}
          icon={Users}
          accent="text-pink"
          source="direct"
          method="GitHub GraphQL totalPullRequestReviewContributions for the period."
        />
        <StatCard
          label="Repositories created"
          value={activity.repositoriesCreated}
          icon={Sparkles}
          accent="text-accent"
          source="direct"
          method="GitHub GraphQL totalRepositoryContributions for the period."
        />
        <StatCard
          label="Repositories you own"
          value={profile.ownedRepoTotal}
          icon={CircleDot}
          accent="text-muted"
          source="direct"
          method="GitHub GraphQL viewer.repositories(totalCount), affiliations: [OWNER]."
        />
        <StatCard
          label="Stars received"
          value={stars.totalStars}
          icon={Star}
          accent="text-amber"
          source="direct"
          method={`Sum of stargazers across ${profile.ownedRepoTotal} owned repositories.`}
        />
        <StatCard
          label="Private contributions"
          value={activity.restrictedContributions}
          icon={CircleDot}
          accent="text-muted"
          source="direct"
          method="GitHub GraphQL restrictedContributionsCount — contributions GitHub counted in private repositories."
        />
      </StaggerGroup>
    </section>
  );
}
