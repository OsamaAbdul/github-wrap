import type { Metadata } from "next";

import { aggregate } from "@/lib/analytics/aggregate";
import type { WrappedData } from "@/lib/analytics/types";
import { defaultPeriodId, getPeriodOptions, resolvePeriod } from "@/lib/analytics/period";
import { fetchWrappedRaw, WrappedDataError } from "@/lib/github/fetchers";
import { GitHubApiError } from "@/lib/github/client";
import { requireSession } from "@/lib/session";
import { WrappedErrorState } from "@/components/wrapped/wrapped-error-state";
import { WrappedExperience } from "@/components/wrapped/wrapped-experience";

export const metadata: Metadata = {
  title: "Your Wrapped",
  description: "Your GitHub activity, wrapped into an interactive story.",
};

type SearchParams = Promise<{ period?: string | string[] }>;

export default async function WrappedPage({ searchParams }: { searchParams: SearchParams }) {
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
    <main className="relative min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] [background-image:radial-gradient(80%_55%_at_50%_0%,rgba(255,255,255,0.12),transparent_65%)]"
      />
      <WrappedExperience data={data} periods={periods} currentPeriodId={period.id} />
    </main>
  );
}
