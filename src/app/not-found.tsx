import Link from "next/link";

import { AuroraBackground } from "@/components/shared/aurora-background";
import { LogoMark } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-16">
      <AuroraBackground />
      <div className="relative text-center">
        <LogoMark size={48} className="mx-auto" />
        <p className="mt-6 font-mono text-sm uppercase tracking-[0.3em] text-accent-2">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          This page has no contributions
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          The link may be incomplete or expired. Share links carry their data in the URL itself —
          if it was truncated in transit, ask for a fresh one.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button asChild>
            <Link href="/">Back to home</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/wrapped">Open Wrapped</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
