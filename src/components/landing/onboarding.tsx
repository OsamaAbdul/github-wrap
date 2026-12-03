import { Check, Fingerprint, KeyRound, Lock, ShieldCheck, Zap } from "lucide-react";

import { ConnectButton } from "@/components/shared/connect-button";
import { LogoMark } from "@/components/shared/logo";
import { LiftCard, Reveal, StaggerChild, StaggerGroup } from "@/components/shared/motion";

const BENEFITS = [
  "One read-only OAuth flow — you approve exactly what is shared.",
  "Your full Wrapped story and dashboard are ready in seconds.",
  "Switch between calendar years or the last 365 days at any time.",
];

const STEPS = [
  {
    icon: KeyRound,
    label: "Step 01",
    title: "Create a GitHub OAuth App",
    detail: "Settings → Developer settings → OAuth Apps",
  },
  {
    icon: Lock,
    label: "Step 02",
    title: "Paste your credentials",
    detail: ".env.local → AUTH_GITHUB_ID + AUTH_GITHUB_SECRET",
  },
  {
    icon: Zap,
    label: "Step 03",
    title: "Connect and get wrapped",
    detail: "One click and your year in code comes to life",
  },
];

/**
 * Onboarding section following the FinChatte layout pattern:
 * benefit column + card column (their signup card → our setup card).
 */
export function Onboarding({ enabled }: { enabled: boolean }) {
  return (
    <section id="how-it-works" className="relative overflow-hidden py-24 sm:py-32">
      {/* ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[550px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-white/12 via-white/5 to-transparent blur-[140px] sm:w-[900px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* left column */}
          <Reveal className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-white">
              <Zap className="size-3.5" aria-hidden="true" />
              <span>Instant setup</span>
            </div>

            <h2 className="text-balance text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">
              Connect your GitHub.
              <br />
              <span className="text-gradient">Get wrapped instantly.</span>
            </h2>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-white/60 sm:text-lg">
              Join the developers turning years of commits into stories worth sharing — with
              statistics that are honest about how every number is produced.
            </p>

            <StaggerGroup
              className="mb-8 mt-8 flex w-full max-w-md flex-col gap-3.5"
              staggerDelay={0.07}
            >
              {BENEFITS.map((benefit) => (
                <StaggerChild key={benefit} y={14}>
                  <div className="flex items-center gap-3 text-sm text-white/80">
                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
                      <Check className="size-3.5" aria-hidden="true" />
                    </div>
                    <span>{benefit}</span>
                  </div>
                </StaggerChild>
              ))}
            </StaggerGroup>

            {/* trust chip card */}
            <LiftCard
              hoverY={-3}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#161616] transition-colors duration-300 hover:border-white/25"
            >
              <div className="flex items-center gap-4 p-4 text-left">
                <div className="flex -space-x-2">
                  {[Lock, ShieldCheck, Fingerprint].map((Icon, index) => (
                    <div
                      key={index}
                      className="flex size-9 items-center justify-center rounded-full border-2 border-[#161616] bg-white/10 text-white transition-transform duration-300 group-hover:scale-105"
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                  ))}
                </div>
                <div className="text-xs">
                  <span className="block font-extrabold text-white">Tokens stay server-side</span>
                  <span className="text-white/50">Encrypted, HTTP-only, never in the browser</span>
                </div>
              </div>
            </LiftCard>
          </Reveal>

          {/* right column — setup card */}
          <Reveal delay={0.12} className="flex justify-center lg:col-span-6">
            <LiftCard
              hoverY={-4}
              pressScale={0.996}
              sweep
              className="glass-strong relative w-full max-w-md rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] transition-colors duration-300 hover:border-white/25"
            >
              <div className="p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-white">Get started</h3>
                    <p className="text-xs text-white/50">Three steps to your Wrapped</p>
                  </div>
                  <div className="shine inline-flex items-center gap-1.5 rounded-full px-3 py-1">
                    <LogoMark size={16} className="rounded-full" />
                    <span className="text-[11px] font-black lowercase tracking-tight">
                      github wrapped
                    </span>
                  </div>
                </div>

                <StaggerGroup className="flex flex-col gap-3.5" staggerDelay={0.07}>
                  {STEPS.map((step) => (
                    <StaggerChild key={step.label} y={14}>
                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 py-3 transition-all duration-200 hover:translate-x-1 hover:border-white/25 hover:bg-black/60">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                          <step.icon className="size-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                            {step.label}
                          </p>
                          <p className="truncate text-sm font-bold text-white">{step.title}</p>
                          <p className="truncate font-mono text-[11px] text-white/50">{step.detail}</p>
                        </div>
                      </div>
                    </StaggerChild>
                  ))}
                </StaggerGroup>

                <div className="mt-6">
                  <ConnectButton
                    enabled={enabled}
                    label="Connect with GitHub"
                    className="w-full"
                    size="lg"
                  />
                </div>

                <div className="mt-4 border-t border-white/[0.08] pt-4 text-center">
                  <p className="text-xs text-white/70">
                    Read-only by default. Add the <code className="rounded bg-white/10 px-1">repo</code>{" "}
                    scope only if you want private activity included.
                  </p>
                </div>
              </div>
            </LiftCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
