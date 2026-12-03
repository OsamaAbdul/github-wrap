"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";

import { cn, formatCompact } from "@/lib/utils";
import { formatNumber } from "@/lib/format";

/**
 * Formatter styles. Serialisable on purpose: this component is a client
 * boundary, and React cannot pass functions from Server Components.
 */
export type CounterFormat = "number" | "compact";

const FORMATTERS: Record<CounterFormat, (value: number) => string> = {
  number: formatNumber,
  compact: formatCompact,
};

/**
 * Counts up from 0 when it enters the viewport. Honours
 * `prefers-reduced-motion` by rendering the final value immediately.
 */
export function AnimatedCounter({
  value,
  duration = 1.1,
  format = "number",
  className,
}: {
  value: number;
  duration?: number;
  format?: CounterFormat;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = React.useState(0);
  const ref = React.useRef<HTMLSpanElement>(null);

  const formatValue = FORMATTERS[format] ?? FORMATTERS.number;

  React.useEffect(() => {
    if (reducedMotion) return;

    const node = ref.current;
    if (!node) return;

    let frame = 0;
    let started = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || started) return;
        started = true;
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / (duration * 1000));
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(value * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.25 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, duration, reducedMotion]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {formatValue(reducedMotion ? value : display)}
    </span>
  );
}
