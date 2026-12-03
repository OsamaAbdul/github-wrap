import { Lightbulb } from "lucide-react";

import { SourceBadge } from "@/components/shared/source-badge";
import type { WrappedData } from "@/lib/analytics/types";

export function InsightsList({ data }: { data: WrappedData }) {
  return (
    <section aria-label="Personal development insights">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Personal insights</h2>
        <SourceBadge
          source="derived"
          method="Every insight is a plain calculation over the direct values shown above — each card states the numbers behind it."
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.insights.map((insight) => (
          <article key={insight.id} className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 text-muted">
              <Lightbulb className="size-4 text-amber" aria-hidden="true" />
              <h3 className="text-xs font-medium uppercase tracking-wider">{insight.label}</h3>
            </div>
            <p className="mt-3 text-lg font-semibold leading-snug">{insight.value}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-2">{insight.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
