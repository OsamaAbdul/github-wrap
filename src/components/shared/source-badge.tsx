"use client";

import * as React from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { MetricSource } from "@/lib/analytics/types";

const SOURCE_COPY: Record<MetricSource, { label: string; long: string }> = {
  direct: {
    label: "Direct",
    long: "Returned directly by the GitHub API — exactly what GitHub reports.",
  },
  derived: {
    label: "Derived",
    long: "Calculated by GitHub Wrapped from direct GitHub values. The formula is shown next to the metric.",
  },
};

export function SourceBadge({
  source,
  method,
  className,
}: {
  source: MetricSource;
  method?: string;
  className?: string;
}) {
  const copy = SOURCE_COPY[source];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={cn(
            "inline-flex cursor-help items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
            source === "direct"
              ? "border-transparent bg-white text-black"
              : "border-white/25 bg-white/5 text-foreground",
            className,
          )}
        >
          {copy.label}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-medium">{copy.long}</p>
        {method ? <p className="mt-1 text-muted">{method}</p> : null}
      </TooltipContent>
    </Tooltip>
  );
}
