import { cn } from "@/lib/utils";

/**
 * Decorative background: aurora blobs + grid. Purely presentational —
 * no data, no numbers, nothing that could be mistaken for a statistic.
 */
export function AuroraBackground({ className, grid = true }: { className?: string; grid?: boolean }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      <div className="aurora" />
      {grid ? <div className="absolute inset-0 bg-grid" /> : null}
    </div>
  );
}
