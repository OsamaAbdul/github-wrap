import { SourceBadge } from "@/components/shared/source-badge";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CalendarDay } from "@/lib/analytics/types";
import { MONTH_LABELS_SHORT } from "@/lib/analytics/period";

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function levelClass(count: number, max: number): string {
  if (count <= 0) return "bg-surface-3";
  const ratio = count / Math.max(1, max);
  if (ratio <= 0.25) return "bg-accent/25";
  if (ratio <= 0.5) return "bg-accent/50";
  if (ratio <= 0.75) return "bg-accent/75";
  return "bg-accent";
}

/**
 * GitHub-style contribution heatmap, laid out as week columns (Sunday-first)
 * exactly like the contribution graph it mirrors.
 */
export function ContributionHeatmap({ days }: { days: CalendarDay[] }) {
  const columns: Array<Array<CalendarDay | null>> = [];
  let current: Array<CalendarDay | null> = [];

  for (const day of days) {
    if (current.length === 0 && day.weekday > 0) {
      for (let pad = 0; pad < day.weekday; pad += 1) current.push(null);
    }
    current.push(day);
    if (day.weekday === 6) {
      columns.push(current);
      current = [];
    }
  }
  if (current.length > 0) {
    while (current.length < 7) current.push(null);
    columns.push(current);
  }

  const max = Math.max(1, ...days.map((day) => day.count));

  let lastMonth = -1;
  const monthLabels = columns.map((column) => {
    const firstDay = column.find((day): day is CalendarDay => Boolean(day));
    if (!firstDay) return "";
    const month = Number(firstDay.date.slice(5, 7)) - 1;
    if (month === lastMonth) return "";
    lastMonth = month;
    return MONTH_LABELS_SHORT[month];
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Contribution heatmap</h2>
        <SourceBadge
          source="direct"
          method="Daily contribution counts from GitHub's contribution graph for the selected period."
        />
      </div>

      <div className="mt-4 overflow-x-auto thin-scroll pb-2">
        <div className="inline-flex flex-col gap-1.5">
          <div className="flex gap-[3px] pl-9">
            {monthLabels.map((label, index) => (
              <div
                key={`month-${index}`}
                className="w-[13px] shrink-0 text-[9px] font-medium text-muted-2"
              >
                {label}
              </div>
            ))}
          </div>

          <div className="flex">
            <div className="mr-1 flex w-8 shrink-0 flex-col gap-[3px] pr-1">
              {WEEKDAY_LABELS.map((label, index) => (
                <div
                  key={`weekday-${index}`}
                  className="flex h-[13px] items-center text-[9px] text-muted-2"
                >
                  {label}
                </div>
              ))}
            </div>

            {columns.map((column, columnIndex) => (
              <div key={`col-${columnIndex}`} className="flex flex-col gap-[3px]">
                {column.map((day, dayIndex) => {
                  if (!day) {
                    return <div key={`empty-${dayIndex}`} className="size-[13px] rounded-[3px]" />;
                  }
                  return (
                    <div
                      key={day.date}
                      title={`${formatNumber(day.count)} ${day.count === 1 ? "contribution" : "contributions"} on ${day.date}`}
                      className={cn(
                        "size-[13px] rounded-[3px] ring-1 ring-inset ring-white/5 transition-transform hover:scale-125",
                        levelClass(day.count, max),
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-2">
        <span>Less</span>
        {["bg-surface-3", "bg-accent/25", "bg-accent/50", "bg-accent/75", "bg-accent"].map(
          (level) => (
            <span key={level} className={cn("size-[11px] rounded-[3px] ring-1 ring-inset ring-white/5", level)} />
          ),
        )}
        <span>More</span>
      </div>
    </div>
  );
}
