import * as React from "react";

import { cn } from "@/lib/utils";

type Variant = "default" | "light" | "shine" | "outline" | "glass";

const variantClasses: Record<Variant, string> = {
  default: "bg-surface-3 text-foreground border-white/15",
  light: "bg-white text-black border-white font-bold",
  shine: "shine border-transparent font-bold",
  outline: "bg-transparent text-muted border-white/20",
  glass: "glass text-foreground",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
