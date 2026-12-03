"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { EASE, Reveal, SPRING, StaggerChild, StaggerGroup } from "@/components/shared/motion";

const FAQS = [
  {
    question: "Where do the statistics come from?",
    answer:
      "Everything is fetched live from GitHub's REST and GraphQL APIs using your account: the contribution graph (commits, pull requests, issues, reviews), GitHub's search totals for pull-request and issue counts, and repository metadata for languages and stars. Each metric in the app is labelled either “Direct” (returned by GitHub) or “Derived” (calculated by us — with the formula shown).",
  },
  {
    question: "How is the language mix calculated?",
    answer:
      "GitHub doesn't expose a personal language breakdown, so we derive one: for each repository you committed to in the period, we weight that repository's language mix (by bytes, from GitHub's language stats) by your commit contributions to it. It is an estimate and is labelled as such.",
  },
  {
    question: "Why might my commit count differ from other tools?",
    answer:
      "We use GitHub's own contribution counts — the same numbers behind your contribution graph. Commits made with unverified e-mails, commits to forks, and merge commits created by GitHub's merge button are excluded by GitHub itself. Where we can, we show the exact query behind a number so you can verify it.",
  },
  {
    question: "Do you store my data?",
    answer:
      "No. There is no database in this app. Your session lives in an encrypted HTTP-only cookie, and aggregated statistics are cached briefly in server memory to keep GitHub's API happy. Nothing is written to disk.",
  },
  {
    question: "What about private repositories?",
    answer:
      "By default the app requests read-only access to your public profile and activity. If you reconnect with the `repo` scope, activity in private repositories you can access is included too — your data remains visible only to you.",
  },
  {
    question: "Does this work on mobile?",
    answer:
      "Yes — the Wrapped experience is designed mobile-first: swipe navigation, tap zones, story-style progress bars and layouts that scale from small phones to ultra-wide displays.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);
  const reduceMotion = useReducedMotion();

  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
      <Reveal className="text-center">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-white/70">FAQ</p>
        <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
          Questions, answered <span className="text-gradient">honestly.</span>
        </h2>
      </Reveal>

      <StaggerGroup className="mt-12 space-y-3" staggerDelay={0.055}>
        {FAQS.map((faq, index) => {
          const isOpen = openIndex === index;
          const panelId = `faq-panel-${index}`;
          return (
            <StaggerChild key={faq.question} y={16}>
              <div
                className={`glass rounded-2xl transition-colors duration-200 ${
                  isOpen ? "border-white/25" : "hover:border-white/20"
                }`}
              >
                <motion.button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  whileTap={reduceMotion ? undefined : { scale: 0.992 }}
                  transition={SPRING}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left text-sm font-bold sm:text-base"
                >
                  <span>{faq.question}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={SPRING}
                    className="inline-flex shrink-0 text-white/70"
                  >
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </motion.span>
                </motion.button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-[#a1a1a1]">
                        {faq.answer}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </StaggerChild>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
