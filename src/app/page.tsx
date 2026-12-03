import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { MarqueeBand, ChipCloud } from "@/components/landing/marquee";
import { Pillars } from "@/components/landing/pillars";
import { Onboarding } from "@/components/landing/onboarding";
import { Privacy } from "@/components/landing/privacy";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/cta";
import { Footer } from "@/components/landing/footer";
import { ScrollProgressBar } from "@/components/shared/motion";
import { SetupChecklist } from "@/components/shared/setup-checklist";
import { getSetupChecks, isFullyConfigured } from "@/lib/env";

export default async function LandingPage() {
  const enabled = isFullyConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-white">
      <ScrollProgressBar />
      <Navbar enabled={enabled} />
      <main className="flex-1">
        {!enabled ? <SetupChecklist checks={getSetupChecks()} /> : null}
        <Hero enabled={enabled} />
        <MarqueeBand />
        <Pillars />
        <div className="py-8">
          <ChipCloud />
        </div>
        <Onboarding enabled={enabled} />
        <Privacy />
        <Faq />
        <FinalCta enabled={enabled} />
      </main>
      <Footer />
    </div>
  );
}
