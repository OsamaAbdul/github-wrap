import { GitCommitHorizontal, GitPullRequest, MessageSquare, Star } from "lucide-react";

import { AnimatedBar, Reveal } from "@/components/shared/motion";
import { SourceBadge } from "@/components/shared/source-badge";
import { formatNumber } from "@/lib/format";
import { monoFromHex } from "@/lib/utils";
import type { WrappedData } from "@/lib/analytics/types";

export function TopRepos({ data }: { data: WrappedData }) {
  const repos = data.repositories;

  return (
    <section aria-label="Top repositories">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Top repositories this period</h2>
        <SourceBadge
          source="derived"
          method="Ranked by activity score = commits + 3×pull requests + 2×issues, from the contribution graph's per-repository breakdown."
        />
      </div>

      <Reveal className="glass mt-4 overflow-hidden rounded-2xl">
        {repos.length > 0 ? (
          <ul className="divide-y divide-border">
            {repos.map((repo, index) => (
              <li
                key={repo.nameWithOwner}
                className="group p-5 transition-colors duration-200 hover:bg-white/[0.03]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface-2 text-xs font-semibold tabular-nums text-muted">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate text-sm font-semibold transition-colors hover:text-accent-2"
                      >
                        {repo.nameWithOwner}
                      </a>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-2">
                        {repo.language ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: monoFromHex(repo.languageColor) }}
                            />
                            {repo.language}
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1">
                          <Star className="size-3" aria-hidden="true" />
                          {formatNumber(repo.stars)}
                        </span>
                        {repo.isFork ? <span className="rounded-full border border-border px-2 py-0.5">fork</span> : null}
                        {repo.isOwned ? <span className="rounded-full border border-border px-2 py-0.5">yours</span> : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <GitCommitHorizontal className="size-3.5 text-green" aria-hidden="true" />
                      {formatNumber(repo.commits)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <GitPullRequest className="size-3.5 text-accent-2" aria-hidden="true" />
                      {formatNumber(repo.pullRequests)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare className="size-3.5 text-amber" aria-hidden="true" />
                      {formatNumber(repo.issues)}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <AnimatedBar
                    percent={Math.max(3, repo.shareOfActivity * 100)}
                    trackClassName="h-1.5 flex-1"
                    delay={index * 0.05}
                  />
                  <span className="shrink-0 text-xs tabular-nums text-muted-2">
                    {Math.round(repo.shareOfActivity * 100)}% of your activity
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-10 text-center text-sm text-muted-2">
            No repository activity inside this period yet.
          </p>
        )}
      </Reveal>
    </section>
  );
}
