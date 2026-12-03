"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surface the digest for debugging without leaking internals to users.
    if (error.digest) {
      console.error(`[github-wrapped] render error (digest ${error.digest})`, error);
    }
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="glass w-full max-w-lg rounded-3xl p-8 text-center">
        <div className="mx-auto inline-flex rounded-2xl border border-danger/30 bg-danger/10 p-3.5">
          <ShieldAlert className="size-7 text-danger" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Something went wrong</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          An unexpected error occurred while rendering this page. Your GitHub data is untouched —
          try again, and if it persists, reconnect your account.
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Button onClick={reset}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
        {error.digest ? (
          <p className="mt-6 font-mono text-xs text-muted-2">
            Reference: {error.digest}
          </p>
        ) : null}
      </div>
    </main>
  );
}
