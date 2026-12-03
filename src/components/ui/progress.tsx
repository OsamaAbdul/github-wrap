import * as React from "react";

import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 0–100 */
  value: number;
  max?: number;
}

export function Progress({ className, value, max = 100, ...props }: ProgressProps) {
  const clamped = Math.min(max, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn("h-1 w-full overflow-hidden rounded-full bg-white/15", className)}
      {...props}
    >
      <div
        className="h-full rounded-full bg-[linear-gradient(180deg,#ffffff,#c9c9c9)] transition-[width] duration-500 ease-out"
        style={{ width: `${(clamped / max) * 100}%` }}
      />
    </div>
  );
}
