import { Skeleton } from "@/components/ui/skeleton";

export default function WrappedLoading() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pb-10 pt-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-10 w-64 rounded-2xl" />
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>

      <div className="relative h-[min(72dvh,760px)] min-h-[520px] w-full overflow-hidden rounded-3xl border border-border bg-surface/60">
        <div className="absolute inset-x-5 top-5 flex gap-1.5">
          {Array.from({ length: 10 }).map((_, index) => (
            <Skeleton key={index} className="h-1 flex-1 rounded-full" />
          ))}
        </div>

        <div className="flex h-full flex-col items-center justify-center gap-6 px-8">
          <Skeleton className="h-3 w-40 rounded-full" />
          <Skeleton className="h-10 w-3/4 rounded-2xl" />
          <Skeleton className="h-24 w-56 rounded-3xl" />
          <div className="grid w-full grid-cols-2 gap-3">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
          </div>
        </div>

        <p className="absolute inset-x-0 bottom-6 text-center text-xs text-muted-2">
          Fetching your GitHub data…
        </p>
      </div>
    </main>
  );
}
