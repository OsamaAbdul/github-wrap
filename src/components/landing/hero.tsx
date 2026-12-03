import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Check, ShieldCheck, Sparkles, Terminal } from "lucide-react";

import { AuroraBackground } from "@/components/shared/aurora-background";
import { ConnectButton } from "@/components/shared/connect-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";

/**
 * Decorative preview of the Wrapped story format — strictly monochrome.
 * Every "number" is an abstract placeholder shape; the production experience
 * never shows fabricated statistics.
 */
function StoryPreview() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-[260px] sm:w-[290px] lg:w-full lg:max-w-[330px]"
    >
      {/* floating context chips */}
      <div className="float-slower absolute -left-10 top-14 z-10 hidden items-center gap-2 rounded-full border border-white/15 bg-white px-4 py-2.5 text-black shadow-[0_15px_35px_rgba(0,0,0,0.6)] sm:flex">
        <span className="text-base">✦</span>
        <span className="text-[11px] font-extrabold leading-tight">10 story slides</span>
      </div>
      <div className="float-slow absolute -right-6 bottom-28 z-10 hidden items-center gap-2 rounded-full bg-white px-4 py-2.5 text-black shadow-[0_15px_35px_rgba(0,0,0,0.6)] sm:flex">
        <div className="flex size-6 items-center justify-center rounded-full bg-black text-white">
          <Check className="size-3.5" aria-hidden="true" />
        </div>
        <span className="text-[11px] font-extrabold">Real GitHub data</span>
      </div>

      {/* phone / story frame */}
      <div className="relative overflow-hidden rounded-[2.25rem] border border-white/15 bg-black shadow-[0_30px_70px_rgba(0,0,0,0.9)]">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(255,255,255,0.16),transparent_60%),radial-gradient(100%_70%_at_80%_100%,rgba(255,255,255,0.08),transparent_55%)]" />
        <div className="relative flex flex-col gap-5 px-5 pb-8 pt-5">
          {/* story progress bars */}
          <div className="flex gap-1.5">
            {[100, 65, 0, 0, 0].map((width, index) => (
              <div key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${width}%` }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="size-7 rounded-full bg-[linear-gradient(135deg,#ffffff,#8a8a8a)]" />
            <div className="h-2.5 w-24 rounded-full bg-white/25" />
          </div>

          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/60">
              Your year in code
            </p>
            <p className="mt-2 text-2xl font-extrabold leading-tight text-white">
              Every commit tells <span className="text-gradient">a story</span>
            </p>
          </div>

          {/* abstract "big number" placeholder */}
          <div className="flex items-center gap-3">
            <div className="h-14 w-32 rounded-2xl bg-white/20 blur-[1.5px]" />
            <div className="space-y-2">
              <div className="h-2.5 w-20 rounded-full bg-white/25" />
              <div className="h-2.5 w-14 rounded-full bg-white/15" />
            </div>
          </div>

          {/* abstract mini-stats */}
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((index) => (
              <div key={index} className="rounded-2xl border border-white/10 bg-white/5 p-2.5">
                <div className="h-2 w-10 rounded-full bg-white/25" />
                <div className="mt-2 h-5 w-full rounded-lg bg-white/15" />
              </div>
            ))}
          </div>

          {/* abstract chart placeholder */}
          <div className="flex h-20 items-end gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-3">
            {[38, 55, 30, 72, 48, 90, 62, 44, 78, 52, 68, 84].map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-md bg-[linear-gradient(180deg,#ffffff,#6d6d6d)] opacity-80"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="h-2.5 w-16 rounded-full bg-white/20" />
            <div className="flex items-center gap-1 text-[11px] text-white/70">
              Swipe to explore
              <ArrowRight className="size-3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Request-time CTA island: renders "Open Wrapped" once signed in. */
async function HeroCta({ enabled }: { enabled: boolean }) {
  const session = await getSession();
  if (session) {
    return (
      <Button asChild size="lg" className="w-full sm:w-auto">
        <Link href="/wrapped">
          <Sparkles className="size-4" aria-hidden="true" />
          Open your Wrapped
        </Link>
      </Button>
    );
  }
  return <ConnectButton enabled={enabled} label="Connect with GitHub" className="w-full sm:w-auto" />;
}

export function Hero({ enabled }: { enabled: boolean }) {
  return (
    <section className="relative overflow-hidden pb-20 pt-36 md:pb-28 md:pt-44">
      <AuroraBackground />
      {/* hero glow blob */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/2 h-[550px] w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-b from-white/15 via-white/5 to-transparent blur-[150px] sm:w-[1000px]"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6">
        <Badge variant="glass" className="mb-6 px-3.5 py-1.5 text-xs font-black uppercase tracking-wider">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Spotify Wrapped — but for your GitHub
        </Badge>

        <h1 className="text-balance text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
          One year of code.
          <br />
          <span className="text-white">Every commit.</span>{" "}
          <span className="text-gradient">Every story.</span>
        </h1>

        <p className="mt-6 max-w-2xl text-balance text-lg leading-relaxed text-[#a1a1a1] sm:text-xl">
          Connect your GitHub account to turn your commits, pull requests, reviews, streaks and
          languages into an interactive story you can explore and share — built entirely from
          real GitHub data.
        </p>

        <div className="mb-16 mt-8 flex w-full max-w-md flex-col items-center justify-center gap-3.5 sm:max-w-none sm:flex-row">
          <Suspense fallback={<Skeleton className="h-12 w-full rounded-full sm:w-56" />}>
            <HeroCta enabled={enabled} />
          </Suspense>
          <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
            <Link href="#how-it-works">
              See how it works
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex max-w-5xl items-center justify-center px-4">
        <div className="relative flex flex-col items-center">
          <StoryPreview />
        </div>
      </div>

      <ul className="relative z-10 mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 text-xs font-bold uppercase tracking-wider text-white/60">
        <li className="inline-flex items-center gap-2">
          <ShieldCheck className="size-4 text-white" aria-hidden="true" />
          Read-only access
        </li>
        <li className="inline-flex items-center gap-2">
          <Terminal className="size-4 text-white" aria-hidden="true" />
          Tokens stay server-side
        </li>
        <li className="inline-flex items-center gap-2">
          <Check className="size-4 text-white" aria-hidden="true" />
          No database, nothing stored
        </li>
      </ul>
    </section>
  );
}
