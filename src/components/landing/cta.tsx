import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

import { ConnectButton } from "@/components/shared/connect-button";
import { Reveal } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";

async function CtaAction({ enabled }: { enabled: boolean }) {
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

export function FinalCta({ enabled }: { enabled: boolean }) {
  return (
    <section className="py-24 text-center">
      <Reveal scale={0.98} className="mx-auto max-w-4xl px-4 sm:px-6">
        <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
          Experience <span className="text-gradient">GitHub Wrapped.</span>
          <br />
          Commit. Ship. Remember.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#a1a1a1] sm:text-lg">
          Commit histories are good. Stories make them unforgettable. Take our word for it —
          you will love your Wrapped.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <Suspense fallback={<Skeleton className="h-12 w-full rounded-full sm:w-56" />}>
            <CtaAction enabled={enabled} />
          </Suspense>
          <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
            <Link href="#features">
              Explore the features
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
