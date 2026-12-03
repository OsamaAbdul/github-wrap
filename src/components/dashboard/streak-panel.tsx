import { CalendarX2, Flame, TrendingUp, Trophy } from "lucide-react";

import { AnimatedCounter } from "@/components/shared/animated-counter";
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

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {tiles.map((tile) => (
          <article key={tile.label} className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2.5 text-muted">
              <tile.icon className="size-4 text-accent-2" aria-hidden="true" />
              <h3 className="text-xs font-medium uppercase tracking-wider">{tile.label}</h3>
            </div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              <AnimatedCounter value={tile.value} format="number" />
              <span className="ml-1.5 text-xs font-normal text-muted">{tile.suffix}</span>
            </p>
            <p className="mt-1.5 text-xs text-muted-2">{tile.detail}</p>
          </article>
        ))}
      </div>

      {streaks.topDays.length > 0 ? (
        <div className="glass mt-4 rounded-2xl p-5">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted">
            Your top 5 days
          </h3>
          <ol className="mt-3 space-y-2">
            {streaks.topDays.map((day, index) => (
              <li key={day.date} className="flex items-center gap-3">
                <span className="w-4 shrink-0 text-xs tabular-nums text-muted-2">{index + 1}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#ffffff,#9a9a9a)]"
                    style={{
                      width: `${Math.max(4, (day.count / Math.max(1, streaks.topDays[0].count)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right text-xs tabular-nums text-muted">
                  {formatNumber(day.count)}
                </span>
                <span className="w-24 shrink-0 text-right text-xs text-muted-2">{day.date}</span>
              </li>
            ))}
          </ol>
        </div>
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
