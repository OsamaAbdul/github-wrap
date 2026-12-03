import {
  BarChart3,
  Share2,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { LiftCard, Reveal, StaggerChild, StaggerGroup } from "@/components/shared/motion";

const PILLARS: Array<{
  icon: LucideIcon;
  emoji: string;
  title: string;
  headline: string;
  body: string;
  checklist: string[];
  chapter: string;
}> = [
  {
    icon: Sparkles,
    emoji: "✦",
    title: "For Your Year in Code",
    headline: "Ten animated slides that turn a year of work into a story.",
    body: "The Wrapped experience is built like a narrative: your activity, your rhythm, your languages, your streaks — revealed one chapter at a time.",
    checklist: [
      "Swipe-friendly story slides designed for mobile first.",
      "Your most productive month, highlighted automatically.",
      "A developer personality derived from your real patterns.",
      "Every stat labelled Direct or Derived — nothing invented.",
    ],
    chapter: "Wrapped Chapter 01",
  },
  {
    icon: BarChart3,
    emoji: "◈",
    title: "For Your Statistics",
    headline: "A dashboard that shows every number — and where it came from.",
    body: "Beyond the story sits a complete statistics dashboard for the people who want the full picture, formulas included.",
    checklist: [
      "Contribution heatmap with streaks and busiest days.",
      "Commits, pull requests, issues and reviews — exact counts.",
      "Monthly trends and weekday rhythms from your own graph.",
      "Language mix with the estimation method spelled out.",
    ],
    chapter: "Wrapped Chapter 02",
  },
  {
    icon: Share2,
    emoji: "➤",
    title: "For Sharing",
    headline: "Export a card, copy a link, post it anywhere.",
    body: "Your year deserves an audience. Every summary is designed to be downloaded, linked and posted — without leaking anything private.",
    checklist: [
      "Download your summary as a polished social card.",
      "Stateless share links that carry only headline numbers.",
      "One-tap posting to X, LinkedIn and the native share sheet.",
      "No tokens, no e-mails, no private repository names — ever.",
    ],
    chapter: "Wrapped Chapter 03",
  },
  {
    icon: Trophy,
    emoji: "✧",
    title: "The Wrapped Effect",
    headline: "Know your patterns. Own your developer story.",
    body: "The point isn't vanity metrics — it's seeing your craft clearly, so the next year of code is even better than the last.",
    checklist: [
      "Discover when and how you do your best work.",
      "See which projects actually carried your year.",
      "Understand your balance between solo craft and teamwork.",
      "Compare periods — last 365 days or any calendar year.",
    ],
    chapter: "Wrapped Chapter 04",
  },
];

/** FinChatte-style pillar cards: icon chip, bold title, checklist, numbered footer. */
export function Pillars() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
      <Reveal className="mx-auto mb-16 max-w-3xl text-center">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-white/70">
          Everything inside
        </p>
        <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
          Your development year, <span className="text-gradient">fully unwrapped.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[#a1a1a1] sm:text-lg">
          Not a vanity dashboard — a data story. Direct metrics, clearly labelled estimates,
          and zero invented numbers.
        </p>
      </Reveal>

      <StaggerGroup className="grid grid-cols-1 gap-8 md:grid-cols-2" staggerDelay={0.09}>
        {PILLARS.map((pillar) => (
          <StaggerChild key={pillar.title} className="h-full">
            <LiftCard
              hoverY={-6}
              sweep
              className="glass h-full rounded-3xl shadow-xl transition-colors duration-300 hover:border-white/30"
            >
              <article className="flex h-full flex-col justify-between p-8 sm:p-10">
                <div>
                  <div className="mb-6 flex items-center gap-3">
                    <span className="inline-block rounded-2xl border border-white/10 bg-black/40 p-3 text-3xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                      {pillar.emoji}
                    </span>
                    <h3 className="text-2xl font-extrabold text-white sm:text-3xl">{pillar.title}</h3>
                  </div>

                  <h4 className="mb-3 text-lg font-bold leading-snug text-white">{pillar.headline}</h4>
                  <p className="mb-8 text-sm leading-relaxed text-[#a1a1a1]">{pillar.body}</p>

                  <ul className="mb-8 space-y-3.5">
                    {pillar.checklist.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors duration-300 group-hover:bg-white/25">
                          <pillar.icon className="size-3" aria-hidden="true" />
                        </div>
                        <span className="text-sm text-neutral-200">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.08] pt-6 text-xs text-[#a1a1a1]">
                  <span>{pillar.chapter}</span>
                  <span className="font-bold text-white transition-transform duration-300 group-hover:translate-x-1.5">
                    Explore →
                  </span>
                </div>
              </article>
            </LiftCard>
          </StaggerChild>
        ))}
      </StaggerGroup>
    </section>
  );
}
