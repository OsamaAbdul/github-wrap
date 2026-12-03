"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarRange, Loader2 } from "lucide-react";

import { SOFT_SPRING, SPRING } from "@/components/shared/motion";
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
  const reduceMotion = useReducedMotion();
  const layoutId = React.useId();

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
          <motion.button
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
            whileHover={pending || reduceMotion ? undefined : { scale: 1.03 }}
            whileTap={pending || reduceMotion ? undefined : { scale: 0.95 }}
            transition={SPRING}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors sm:text-sm",
              active ? "text-[#050505]" : "text-muted hover:bg-white/10 hover:text-foreground",
              pending && !active ? "opacity-60" : null,
            )}
            title={period.range}
          >
            {active ? (
              <motion.span
                layoutId={`period-active-pill-${layoutId}`}
                transition={SOFT_SPRING}
                className="shine shadow-glow pointer-events-none absolute inset-0 rounded-full"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {period.label}
              {pending && active ? <Loader2 className="size-3 animate-spin" aria-hidden="true" /> : null}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
