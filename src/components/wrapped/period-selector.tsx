"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarRange, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PeriodOption } from "@/lib/analytics/period";

/**
 * Period switcher. Changing the period re-renders the server page for the new
 * window (`?period=…`), so all numbers are always fetched fresh from GitHub.
 */
export function PeriodSelector({
  periods,
  currentPeriodId,
  basePath = "/wrapped",
  className,
}: {
  periods: PeriodOption[];
  currentPeriodId: string;
  basePath?: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  return (
    <div
      role="group"
      aria-label="Select a time period"
      className={cn(
        "no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-border bg-surface/80 p-1",
        className,
      )}
    >
      <span className="hidden shrink-0 items-center gap-1.5 pl-2 pr-1 text-xs text-muted-2 sm:inline-flex">
        <CalendarRange className="size-3.5" aria-hidden="true" />
        Period
      </span>
      {periods.map((period) => {
        const active = period.id === currentPeriodId;
        return (
          <button
            key={period.id}
            type="button"
            aria-pressed={active}
            disabled={pending}
            onClick={() => {
              if (active) return;
              startTransition(() => {
                router.push(`${basePath}?period=${encodeURIComponent(period.id)}`);
              });
            }}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-extrabold transition-all sm:text-sm",
              active
                ? "shine shadow-glow"
                : "text-muted hover:bg-white/10 hover:text-foreground",
              pending && !active ? "opacity-60" : null,
            )}
            title={period.range}
          >
            {period.label}
            {pending && active ? <Loader2 className="size-3 animate-spin" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}
