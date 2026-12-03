import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Check, ShieldCheck, Sparkles, Terminal } from "lucide-react";

import { AuroraBackground } from "@/components/shared/aurora-background";
import { ConnectButton } from "@/components/shared/connect-button";
import { FadeInChild, FadeInGroup, Reveal } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";
import { StoryPreview } from "./story-preview";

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

      <FadeInGroup
        staggerDelay={0.08}
        className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6"
      >
        <FadeInChild y={14}>
          <Badge variant="glass" className="mb-6 px-3.5 py-1.5 text-xs font-black uppercase tracking-wider">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Spotify Wrapped — but for your GitHub
          </Badge>
        </FadeInChild>

        <FadeInChild y={20}>
          <h1 className="text-balance text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
            One year of code.
            <br />
            <span className="text-white">Every commit.</span>{" "}
            <span className="text-gradient">Every story.</span>
          </h1>
        </FadeInChild>

        <FadeInChild y={18}>
          <p className="mt-6 max-w-2xl text-balance text-lg leading-relaxed text-[#a1a1a1] sm:text-xl">
            Connect your GitHub account to turn your commits, pull requests, reviews, streaks and
            languages into an interactive story you can explore and share — built entirely from
            real GitHub data.
          </p>
        </FadeInChild>

        <FadeInChild y={16} className="w-full">
          <div className="mb-16 mt-8 flex w-full max-w-md flex-col items-center justify-center gap-3.5 sm:mx-auto sm:max-w-none sm:flex-row">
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
        </FadeInChild>
      </FadeInGroup>

      <div className="relative z-10 mx-auto flex max-w-5xl items-center justify-center px-4">
        <div className="relative flex flex-col items-center">
          <StoryPreview />
        </div>
      </div>

      <Reveal delay={0.1} y={16}>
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
      </Reveal>
    </section>
  );
}
