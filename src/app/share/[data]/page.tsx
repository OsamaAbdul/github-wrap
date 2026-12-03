import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";

import { AuroraBackground } from "@/components/shared/aurora-background";
import { GithubMark } from "@/components/shared/github-icon";
import { LogoMark } from "@/components/shared/logo";
import { FadeIn, Pressable, Reveal } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { idCardDataFromPayload } from "@/components/wrapped/id-card";
import { ShareableIdCardShowcase } from "@/components/wrapped/shareable-id-card";
import { decodeSharePayload, type SharePayload } from "@/lib/share";

type Params = Promise<{ data: string }>;

// Blocking route: the share page renders at request time (no I/O involved), so
// `notFound()` can return a real 404 status instead of a postponed shell.
export const instant = false;

async function readPayload(params: Params): Promise<SharePayload | null> {
  await connection();
  const { data } = await params;
  return decodeSharePayload(data);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const payload = await readPayload(params);
  if (!payload) notFound();
  const title = `${payload.n ?? payload.u}'s GitHub Wrapped ${payload.p}`;
  const description = `${payload.x.toLocaleString("en-US")} contributions, ${payload.c.toLocaleString("en-US")} commits and a ${payload.s}-day streak — see the story behind the numbers.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: "/wrap.png",
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/wrap.png"],
    },
  };
}

export default async function SharePage({ params }: { params: Params }) {
  const payload = await readPayload(params);
  if (!payload) notFound();

  return (
    <main className="relative flex min-h-screen flex-col items-center px-4 py-12 sm:py-16">
      <AuroraBackground />

      <div className="relative w-full max-w-2xl">
        <div className="flex items-center justify-between">
          <Pressable hoverScale={1.04} tapScale={0.96}>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <LogoMark size={28} />
              <span className="text-sm font-semibold">
                GitHub <span className="text-gradient">Wrapped</span>
              </span>
            </Link>
          </Pressable>
          <Badge variant="glass" className="px-3 py-1 text-xs">
            Shared summary
          </Badge>
        </div>

        <FadeIn y={20}>
          <section className="glass mt-6 overflow-hidden rounded-3xl">
          <div className="bg-[linear-gradient(135deg,#ffffff_0%,#ececec_45%,#cfcfcf_100%)] px-7 py-8 text-black">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-black/60">
              GitHub Wrapped · {payload.p}
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {payload.n ?? payload.u}&apos;s year in code
            </h1>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-black/70">
              <GithubMark className="size-4" />@{payload.u}
              {payload.r ? <span className="text-black/50">· {payload.r}</span> : null}
            </p>
            {payload.t ? (
              <p className="mt-5 inline-flex rounded-full border border-black/20 bg-black/10 px-3.5 py-1.5 text-xs font-bold text-black">
                {payload.t}
                {payload.g ? ` — ${payload.g}` : ""}
              </p>
            ) : null}
          </div>

          <div className="px-7 py-7">
            {/* the shareable hanging ID card with 3D hover tilt & PNG download */}
            <ShareableIdCardShowcase data={idCardDataFromPayload(payload)} />

            <p className="mt-6 border-t border-border pt-5 text-xs leading-relaxed text-muted-2">
              This card contains only the headline numbers the author chose to share - no tokens,
              e-mail addresses or private repository names. Statistics were computed from the
              author&apos;s own GitHub account data.
            </p>
          </div>
        </section>
        </FadeIn>

        <Reveal delay={0.1}>
          <section className="glass mt-6 rounded-3xl p-7 text-center">
            <h2 className="text-xl font-semibold tracking-tight">
              Curious about your own year in code?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              Connect your GitHub account and turn your commits, pull requests and streaks into your
              own Wrapped story.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/">
                  Get your GitHub Wrapped
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </section>
        </Reveal>
      </div>
    </main>
  );
}
