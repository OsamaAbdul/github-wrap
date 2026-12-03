import { CalendarX2, Flame, TrendingUp, Trophy } from "lucide-react";

import { AnimatedCounter } from "@/components/shared/animated-counter";
import { AnimatedBar, LiftCard, Reveal, StaggerChild, StaggerGroup } from "@/components/shared/motion";
import { SourceBadge } from "@/components/shared/source-badge";
import { formatNumber } from "@/lib/format";
import type { WrappedData } from "@/lib/analytics/types";

export function StreakPanel({ data }: { data: WrappedData }) {
  const { streaks, activity, trends, period } = data;

  const tiles = [
    {
      icon: Flame,
      label: "Longest streak",
      value: streaks.longest,
      suffix: "days",
      detail:
        streaks.longestStart && streaks.longestEnd
          ? `${streaks.longestStart} → ${streaks.longestEnd}`
          : "No streak data",
    },
    {
      icon: Trophy,
      label: "Biggest day",
      value: streaks.busiestDay?.count ?? 0,
      suffix: "contributions",
      detail: streaks.busiestDay ? streaks.busiestDay.date : "No activity",
    },
    {
      icon: TrendingUp,
      label: "Average per active day",
      value: activity.averagePerActiveDay,
      suffix: "contributions",
      detail: `${formatNumber(activity.activeDays)} active of ${formatNumber(period.totalDays)} days`,
    },
    {
      icon: CalendarX2,
      label: "Longest quiet stretch",
      value: streaks.longestGap,
      suffix: "days",
      detail: streaks.longestGapStart ? `started ${streaks.longestGapStart}` : "No quiet stretches",
    },
  ];

  return (
    <section aria-label="Streaks and rhythm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Streaks &amp; rhythm</h2>
        <SourceBadge
          source="derived"
          method="Computed from daily contribution-graph counts across the selected period."
        />
      </div>

      <StaggerGroup className="mt-4 grid gap-4 sm:grid-cols-2" staggerDelay={0.06}>
        {tiles.map((tile) => (
          <StaggerChild key={tile.label} y={16}>
            <LiftCard
              hoverY={-4}
              className="glass rounded-2xl transition-colors duration-200 hover:border-white/25"
            >
              <article className="p-5">
                <div className="flex items-center gap-2.5 text-muted">
                  <tile.icon
                    className="size-4 text-accent-2 transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <h3 className="text-xs font-medium uppercase tracking-wider">{tile.label}</h3>
                </div>
                <p className="mt-3 text-2xl font-semibold tabular-nums">
                  <AnimatedCounter value={tile.value} format="number" />
                  <span className="ml-1.5 text-xs font-normal text-muted">{tile.suffix}</span>
                </p>
                <p className="mt-1.5 text-xs text-muted-2">{tile.detail}</p>
              </article>
            </LiftCard>
          </StaggerChild>
        ))}
      </StaggerGroup>

      {streaks.topDays.length > 0 ? (
        <Reveal delay={0.08} className="glass mt-4 rounded-2xl p-5">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted">
            Your top 5 days
          </h3>
          <ol className="mt-3 space-y-2.5">
            {streaks.topDays.map((day, index) => (
              <li
                key={day.date}
                className="flex items-center gap-3 rounded-lg px-1.5 py-1 transition-colors hover:bg-white/[0.04]"
              >
                <span className="w-4 shrink-0 text-xs tabular-nums text-muted-2">{index + 1}</span>
                <AnimatedBar
                  percent={Math.max(4, (day.count / Math.max(1, streaks.topDays[0].count)) * 100)}
                  trackClassName="h-2 flex-1"
                  delay={index * 0.06}
                />
                <span className="w-24 shrink-0 text-right text-xs tabular-nums text-muted">
                  {formatNumber(day.count)}
                </span>
                <span className="w-24 shrink-0 text-right text-xs text-muted-2">{day.date}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      ) : null}

      <p className="mt-4 text-xs leading-relaxed text-muted-2">
        Weekend share of your contributions:{" "}
        <span className="font-medium text-muted">{Math.round(trends.weekendShare * 100)}%</span> —
        computed from {formatNumber(data.calendar.total)} contributions on{" "}
        {formatNumber(activity.activeDays)} active days.
      </p>
    </section>
  );
}
