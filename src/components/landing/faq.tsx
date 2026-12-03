import { ChevronDown } from "lucide-react";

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
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-white/70">FAQ</p>
        <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
          Questions, answered <span className="text-gradient">honestly.</span>
        </h2>
      </div>

      <div className="mt-12 space-y-3">
        {FAQS.map((faq) => (
          <details
            key={faq.question}
            className="glass rounded-2xl p-5 transition-colors hover:border-white/25"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold sm:text-base">
              {faq.question}
              <ChevronDown
                className="size-4 shrink-0 text-white/70 transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-[#a1a1a1]">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
