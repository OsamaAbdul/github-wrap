import Link from "next/link";
import { AlertTriangle, RefreshCw, Sparkles } from "lucide-react";

import { AuroraBackground } from "@/components/shared/aurora-background";
import { Button } from "@/components/ui/button";

export function WrappedErrorState({
  message,
  periodId,
}: {
  message: string;
  periodId: string;
}) {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center px-4 py-16">
      <AuroraBackground />
      <div className="glass relative w-full max-w-lg rounded-3xl p-8 text-center">
        <div className="mx-auto inline-flex rounded-2xl border border-danger/30 bg-danger/10 p-3.5">
          <AlertTriangle className="size-7 text-danger" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">We couldn&apos;t build your Wrapped</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{message}</p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button asChild>
            <Link href={`/wrapped?period=${encodeURIComponent(periodId)}`}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">
              <Sparkles className="size-4" aria-hidden="true" />
              Back to home
            </Link>
          </Button>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted-2">
          If this keeps happening, you may have hit GitHub&apos;s API rate limit — it resets
          automatically. Reconnecting your account with the <code>repo</code> scope also helps if
          part of your activity is private.
        </p>
      </div>
    </main>
  );
}
