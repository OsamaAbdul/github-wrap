import { Database, Info, ShieldCheck } from "lucide-react";

import { LiftCard, Reveal, StaggerChild, StaggerGroup } from "@/components/shared/motion";

const SOURCES = [
  {
    title: "Contribution graph",
    detail:
      "Commits, pull requests, issues, reviews and repository contributions come from GitHub's GraphQL `contributionsCollection`, the exact source of your public contribution graph — including the daily heatmap.",
  },
  {
    title: "Pull request & issue totals",
    detail:
      "GitHub search counts (`author:you type:pr created:…`) return exact match totals, not capped result lists, so counts stay accurate past the 1,000-result search window.",
  },
  {
    title: "Profile & repositories",
    detail:
      "Profile metadata, follower counts and owned repositories come from the GraphQL `viewer` field and the REST `/user` endpoint.",
  },
  {
    title: "Language mix (estimate)",
    detail:
      "Weighted per repository: language byte shares (GitHub language stats) multiplied by your commit contributions to that repository. Labelled “Derived” everywhere it appears.",
  },
];

export function Methodology({ notices }: { notices: string[] }) {
  return (
    <section aria-label="How the numbers are produced">
      <Reveal className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex rounded-2xl border border-border-strong bg-surface-2 p-2.5">
            <Database className="size-5 text-accent-2" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold tracking-tight">How these numbers are produced</h2>
            <p className="text-xs text-muted">
              Direct values are returned by GitHub. Derived values state their formula. Nothing is
              fabricated or filled in with sample data.
            </p>
          </div>
        </div>

        <StaggerGroup className="mt-6 grid gap-4 md:grid-cols-2" staggerDelay={0.06}>
          {SOURCES.map((source) => (
            <StaggerChild key={source.title} y={14} className="h-full">
              <LiftCard
                hoverY={-3}
                className="h-full rounded-2xl border border-border bg-surface/60 transition-colors duration-200 hover:border-white/20"
              >
                <div className="p-4">
                  <h3 className="text-sm font-semibold">{source.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{source.detail}</p>
                </div>
              </LiftCard>
            </StaggerChild>
          ))}
        </StaggerGroup>

        {notices.length > 0 ? (
          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber/25 bg-amber/5 p-4">
            <Info className="mt-0.5 size-4 shrink-0 text-amber" aria-hidden="true" />
            <div className="text-xs leading-relaxed text-muted">
              {notices.map((notice) => (
                <p key={notice}>{notice}</p>
              ))}
            </div>
          </div>
        ) : null}

        <p className="mt-6 flex items-start gap-2 border-t border-border pt-5 text-xs leading-relaxed text-muted-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green" aria-hidden="true" />
          GitHub Wrapped reads your data on demand and stores nothing. Your access token stays in an
          encrypted, HTTP-only cookie and is never sent to the browser. Not affiliated with GitHub,
          Inc.
        </p>
      </Reveal>
    </section>
  );
}
