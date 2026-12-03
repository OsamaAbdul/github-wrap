import type { Metadata } from "next";

import { aggregate } from "@/lib/analytics/aggregate";
import type { WrappedData } from "@/lib/analytics/types";
import { defaultPeriodId, getPeriodOptions, resolvePeriod } from "@/lib/analytics/period";
import { fetchWrappedRaw, WrappedDataError } from "@/lib/github/fetchers";
import { GitHubApiError } from "@/lib/github/client";
import { requireSession } from "@/lib/session";
import { ActivityTrends } from "@/components/dashboard/activity-trends";
import { CollaborationPanel } from "@/components/dashboard/collaboration-panel";
import { ContributionHeatmap } from "@/components/dashboard/contribution-heatmap";
import { InsightsList } from "@/components/dashboard/insights-list";
import { LanguageChart } from "@/components/dashboard/language-chart";
import { Methodology } from "@/components/dashboard/methodology";
import { ProfileHeader } from "@/components/dashboard/profile-header";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { StreakPanel } from "@/components/dashboard/streak-panel";
import { TopRepos } from "@/components/dashboard/top-repos";
import { Reveal, ScrollProgressBar } from "@/components/shared/motion";
import { WrappedErrorState } from "@/components/wrapped/wrapped-error-state";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Explore every GitHub statistic behind your Wrapped.",
};

type SearchParams = Promise<{ period?: string | string[] }>;

export default async function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireSession();
  const params = await searchParams;

  const requested = Array.isArray(params.period) ? params.period[0] : params.period;
  const period = resolvePeriod(requested && requested.length > 0 ? requested : defaultPeriodId());
  const periods = getPeriodOptions();

  let data: WrappedData | null = null;
  let errorMessage: string | null = null;

  try {
    data = aggregate(await fetchWrappedRaw(session, period), period);
  } catch (error) {
    errorMessage =
      error instanceof WrappedDataError
        ? error.userMessage
        : error instanceof GitHubApiError
          ? error.toUserMessage()
          : "An unexpected error occurred while loading your GitHub data.";
  }

  if (!data) {
    return (
      <WrappedErrorState
        message={errorMessage ?? "Unable to load your data."}
        periodId={period.id}
      />
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-3.5 pb-16 pt-5 sm:px-6 sm:pb-20 sm:pt-8">
      <ScrollProgressBar />
      <div className="flex flex-col gap-6 sm:gap-10">
        <ProfileHeader data={data} periods={periods} currentPeriodId={period.id} />
        <StatsGrid data={data} />

        <Reveal>
          <section className="glass rounded-3xl p-4 transition-colors duration-300 hover:border-white/20 sm:p-8">
            <ContributionHeatmap days={data.calendar.days} />
          </section>
        </Reveal>

        <StreakPanel data={data} />
        <ActivityTrends data={data} />
        <LanguageChart data={data} />
        <TopRepos data={data} />
        <CollaborationPanel data={data} />
        <InsightsList data={data} />
        <Methodology notices={data.notices} />
      </div>
    </main>
  );
}
