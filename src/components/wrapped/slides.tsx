"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  Flame,
  GitMerge,
  GitPullRequest,
  MessageSquare,
  Sparkles,
  Star,
  Trophy,
  Users,
} from "lucide-react";

import { AnimatedCounter } from "@/components/shared/animated-counter";
import { GithubMark } from "@/components/shared/github-icon";
import { AnimatedBar, EASE, FadeInChild, FadeInGroup, SPRING } from "@/components/shared/motion";
import { SourceBadge } from "@/components/shared/source-badge";
import { Badge } from "@/components/ui/badge";
import { formatNumber, pluralize } from "@/lib/format";
import { cn, formatPercent, monoFromHex, monoShade } from "@/lib/utils";
import type { MetricSource, WrappedData } from "@/lib/analytics/types";
import { SummaryCard } from "./summary-card";

/* ---------------------------------------------------------------------- */
/* Building blocks                                                         */
/* ---------------------------------------------------------------------- */

function StatValue({ value, className }: { value: number | null; className?: string }) {
  if (value === null) {
    return (
      <span className={cn("tabular-nums text-muted-2", className)} title="Unavailable at fetch time">
        —
      </span>
    );
  }
  return <AnimatedCounter value={value} format="number" className={className} />;
}

function SlideFrame({
  eyebrow,
  title,
  subtitle,
  children,
  source,
  method,
  align = "center",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  source?: MetricSource;
  method?: string;
  align?: "center" | "left";
}) {
  return (
    <FadeInGroup
      staggerDelay={0.06}
      className={cn(
        "flex min-h-full flex-col justify-center px-5 py-4 sm:px-8 sm:py-6",
        align === "center" ? "items-center text-center" : "items-start text-left",
      )}
    >
      {eyebrow ? (
        <FadeInChild y={10}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50 sm:text-[11px]">
            {eyebrow}
          </p>
        </FadeInChild>
      ) : null}
      <FadeInChild y={14} className="w-full">
        <h2
          className={cn(
            "mt-2 max-w-[22ch] break-words text-[clamp(1.45rem,5.8vw,2.25rem)] font-bold leading-[1.12] tracking-tight",
            align === "center" && "mx-auto",
          )}
        >
          {title}
        </h2>
      </FadeInChild>
      {subtitle ? (
        <FadeInChild y={12}>
          <p
            className={cn(
              "mt-2.5 max-w-[36ch] text-xs leading-relaxed text-muted sm:text-sm",
              align === "center" && "mx-auto",
            )}
          >
            {subtitle}
          </p>
        </FadeInChild>
      ) : null}
      {children ? <FadeInChild y={16} className="mt-5 w-full sm:mt-6">{children}</FadeInChild> : null}
      {source ? (
        <FadeInChild y={10} className="mt-5 sm:mt-6">
          <SourceBadge source={source} method={method} />
        </FadeInChild>
      ) : null}
    </FadeInGroup>
  );
}

function MiniStat({
  label,
  value,
  icon,
  accent,
  suffix,
}: {
  label: string;
  value: number | null;
  icon: React.ReactNode;
  accent: string;
  suffix?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -3, scale: 1.02 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={SPRING}
      className="glass rounded-2xl p-3 text-left transition-colors hover:border-white/25 sm:p-4"
    >
      <div className="flex items-center gap-1.5 text-muted sm:gap-2">
        <span className={cn("inline-flex shrink-0", accent)}>{icon}</span>
        <p className="truncate text-[10px] font-medium uppercase tracking-wider sm:text-[11px]">
          {label}
        </p>
      </div>
      <p className="mt-1.5 text-xl font-semibold tabular-nums tracking-tight sm:mt-2 sm:text-2xl">
        <StatValue value={value} />
        {suffix ? <span className="ml-1 text-xs font-normal text-muted sm:text-sm">{suffix}</span> : null}
      </p>
    </motion.div>
  );
}

function MiniTextStat({
  label,
  text,
  icon,
  accent,
}: {
  label: string;
  text: string | null;
  icon: React.ReactNode;
  accent: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -3, scale: 1.02 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={SPRING}
      className="glass rounded-2xl p-3 text-left transition-colors hover:border-white/25 sm:p-4"
    >
      <div className="flex items-center gap-1.5 text-muted sm:gap-2">
        <span className={cn("inline-flex shrink-0", accent)}>{icon}</span>
        <p className="truncate text-[10px] font-medium uppercase tracking-wider sm:text-[11px]">
          {label}
        </p>
      </div>
      <p className="mt-1.5 truncate text-base font-semibold sm:mt-2 sm:text-lg">{text ?? "—"}</p>
    </motion.div>
  );
}

function BarRow({
  label,
  share,
  color,
  value,
  delay = 0,
}: {
  label: string;
  share: number;
  color: string;
  value?: React.ReactNode;
  delay?: number;
}) {
  return (
    <div className="text-left">
      <div className="flex items-baseline justify-between gap-3">
        <p className="truncate text-sm font-medium">{label}</p>
        <p className="shrink-0 text-xs tabular-nums text-muted">
          {value ?? formatPercent(share)}
        </p>
      </div>
      <div className="mt-1.5">
        <AnimatedBar
          percent={Math.max(3, share * 100)}
          color={color}
          delay={delay}
          trigger="mount"
          trackClassName="h-2 bg-surface-3"
        />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Slides                                                                  */
/* ---------------------------------------------------------------------- */

function IntroSlide({ data }: { data: WrappedData }) {
  return (
    <SlideFrame
      eyebrow={`${data.period.label} · ${data.period.range}`}
      title={
        <>
          {data.profile.name ?? data.profile.login}, here is your year in code
        </>
      }
      subtitle="Everything you are about to see comes from your own GitHub account — no estimates dressed up as facts."
    >
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="absolute -inset-3 rounded-[2rem] bg-[linear-gradient(135deg,#ffffff,#8a8a8a)] opacity-40 blur-xl" />
          {data.profile.avatarUrl ? (
            <Image
              src={data.profile.avatarUrl}
              alt={`${data.profile.login}'s avatar`}
              width={112}
              height={112}
              priority
              className="relative size-28 rounded-[1.75rem] border-2 border-white/20"
            />
          ) : (
            <div className="relative size-28 rounded-[1.75rem] border-2 border-white/20 bg-surface-3" />
          )}
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-muted">
            <GithubMark className="mr-1 inline size-3" /> @{data.profile.login}
          </span>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">
            Total contributions
          </p>
          <p className="mt-1 text-[clamp(3rem,12vw,5.5rem)] font-semibold leading-none tracking-tight text-gradient">
            <StatValue value={data.activity.totalContributions} />
          </p>
          <p className="mt-2 text-sm text-muted">
            across {data.activity.activeDays} active {pluralize(data.activity.activeDays, "day")}
          </p>
        </div>
      </div>
    </SlideFrame>
  );
}

function ActivitySlide({ data }: { data: WrappedData }) {
  return (
    <SlideFrame
      eyebrow="Your developer activity"
      title="This is what shipping looked like"
      subtitle="Counts mirror GitHub's contribution graph for your selected period."
      source="direct"
      method="GitHub GraphQL contributionsCollection — the same source as your profile contribution graph."
    >
      <div className="grid grid-cols-2 gap-3">
        <MiniStat
          label="Commits"
          value={data.activity.commits}
          icon={<GithubMark className="size-4" />}
          accent="text-accent-2"
        />
        <MiniStat
          label="Pull requests"
          value={data.collaboration.prsCreated}
          icon={<GitPullRequest className="size-4" />}
          accent="text-green"
        />
        <MiniStat
          label="Issues opened"
          value={data.collaboration.issuesOpened}
          icon={<MessageSquare className="size-4" />}
          accent="text-amber"
        />
        <MiniStat
          label="Code reviews"
          value={data.activity.reviews}
          icon={<Users className="size-4" />}
          accent="text-pink"
        />
        <MiniStat
          label="Repos created"
          value={data.activity.repositoriesCreated}
          icon={<Sparkles className="size-4" />}
          accent="text-accent"
        />
        <MiniStat
          label="Daily average"
          value={Math.round(data.activity.averagePerDay * 10) / 10}
          icon={<CalendarDays className="size-4" />}
          accent="text-muted"
        />
      </div>
    </SlideFrame>
  );
}

function JourneySlide({ data }: { data: WrappedData }) {
  const months = data.trends.monthly;
  const max = Math.max(1, ...months.map((month) => month.total));
  const reduceMotion = useReducedMotion();

  return (
    <SlideFrame
      eyebrow="Your coding journey"
      title="The rhythm of your year"
      subtitle="Contributions per month across your selected period."
      source="derived"
      method="Monthly buckets summed from daily contribution-graph counts."
    >
      {months.length > 0 ? (
        <div className="glass rounded-2xl p-5">
          <div className="flex h-36 items-end gap-1.5">
            {months.map((month, index) => (
              <div key={month.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <motion.div
                  className="w-full origin-bottom rounded-t-lg bg-[linear-gradient(180deg,#ffffff,#7a7a7a)]"
                  style={{ height: `${Math.max(4, (month.total / max) * 100)}%` }}
                  initial={reduceMotion ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  whileHover={reduceMotion ? undefined : { scaleY: 1.08 }}
                  transition={{
                    scaleY: { duration: 0.55, delay: 0.15 + index * 0.035, ease: EASE },
                  }}
                  title={`${month.label}: ${month.total}`}
                />
                <span className="text-[9px] font-medium uppercase tracking-wide text-muted-2">
                  {month.labelShort}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted">No monthly activity to plot for this period.</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <MiniTextStat
          label="Most active weekday"
          text={data.trends.mostActiveWeekday?.label ?? null}
          icon={<CalendarDays className="size-4" />}
          accent="text-accent-2"
        />
        <MiniTextStat
          label="Busiest month"
          text={data.trends.mostActiveMonth?.label ?? null}
          icon={<Flame className="size-4" />}
          accent="text-danger"
        />
      </div>
    </SlideFrame>
  );
}

function MonthSlide({ data }: { data: WrappedData }) {
  const top = [...data.trends.monthly].sort((a, b) => b.total - a.total).slice(0, 3);

  return (
    <SlideFrame
      eyebrow="Your most productive month"
      title={
        data.trends.mostActiveMonth ? (
          <>
            <span className="text-gradient-warm">{data.trends.mostActiveMonth.label}</span> was your
            strongest month
          </>
        ) : (
          "No standout month this period"
        )
      }
      subtitle={
        data.trends.mostActiveMonth
          ? `${formatNumber(data.trends.mostActiveMonth.total)} contributions landed in that month alone.`
          : "Pick a different period to see monthly peaks."
      }
      source="derived"
      method="Sum of daily contribution-graph counts per calendar month."
    >
      {top.length > 0 ? (
        <div className="mx-auto w-full max-w-md space-y-3">
          {top.map((month, index) => (
            <BarRow
              key={month.key}
              label={`${index === 0 ? "★ " : ""}${month.label}`}
              share={month.total / Math.max(1, top[0].total)}
              color={monoShade(index, 3)}
              value={`${formatNumber(month.total)} contributions`}
              delay={0.12 + index * 0.08}
            />
          ))}
        </div>
      ) : null}
    </SlideFrame>
  );
}

function LanguageSlide({ data }: { data: WrappedData }) {
  const languages = data.languages.languages.slice(0, 5);

  return (
    <SlideFrame
      eyebrow="Your favourite language"
      title={
        languages[0] ? (
          <>
            <span className="text-gradient">{languages[0].name}</span> carried your year
          </>
        ) : (
          "No language mix this period"
        )
      }
      subtitle={
        languages[0]
          ? `${formatPercent(languages[0].percent)} of your weighted language usage.`
          : "Commit to a few repositories and the mix appears here."
      }
      source="derived"
      method={data.languages.method}
    >
      {languages.length > 0 ? (
        <div className="mx-auto w-full max-w-md space-y-3.5">
          {languages.map((language, index) => (
            <BarRow
              key={language.name}
              label={language.name}
              share={language.percent}
              color={monoFromHex(language.color) ?? monoShade(index, languages.length)}
              delay={0.1 + index * 0.07}
            />
          ))}
        </div>
      ) : null}
    </SlideFrame>
  );
}

function ReposSlide({ data }: { data: WrappedData }) {
  const repos = data.repositories.slice(0, 3);

  return (
    <SlideFrame
      eyebrow="Your repository highlights"
      title={repos[0] ? `Your home was ${repos[0].nameWithOwner}` : "No repository activity yet"}
      subtitle={
        repos[0]
          ? `${Math.round(repos[0].shareOfActivity * 100)}% of your repository activity this period went here.`
          : "Repository highlights appear once you contribute inside the period."
      }
      source="derived"
      method="Activity score = commits + 3×pull requests + 2×issues, per repository."
    >
      {repos.length > 0 ? (
        <div className="mx-auto w-full max-w-md space-y-3">
          {repos.map((repo, index) => (
            <motion.a
              key={repo.nameWithOwner}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING}
              className="glass block rounded-2xl p-3.5 text-left transition-colors hover:border-white/30 sm:p-4"
            >
              <div className="flex items-center justify-between gap-2.5">
                <p className="min-w-0 truncate text-sm font-semibold">
                  {index === 0 ? "🏆 " : ""}
                  {repo.nameWithOwner}
                </p>
                <Badge variant="glass" className="shrink-0">
                  <Star className="size-3" aria-hidden="true" />
                  {formatNumber(repo.stars)}
                </Badge>
              </div>
              <div className="mt-2 flex items-center gap-3 text-xs text-muted">
                <span>{formatNumber(repo.commits)} commits</span>
                <span>·</span>
                <span>{formatNumber(repo.pullRequests)} PRs</span>
                {repo.language ? (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: monoFromHex(repo.languageColor) }}
                      />
                      {repo.language}
                    </span>
                  </>
                ) : null}
              </div>
            </motion.a>
          ))}
        </div>
      ) : null}
    </SlideFrame>
  );
}

function CollaborationSlide({ data }: { data: WrappedData }) {
  const { collaboration } = data;

  return (
    <SlideFrame
      eyebrow="Your collaboration stats"
      title="Code is a team sport"
      subtitle="Pull requests, reviews and issues — the work that happens between the commits."
      source="direct"
      method="GitHub search totals for PRs and issues; review contributions from the contribution graph."
    >
      <div className="grid grid-cols-2 gap-3">
        <MiniStat
          label="PRs opened"
          value={collaboration.prsCreated}
          icon={<GitPullRequest className="size-4" />}
          accent="text-green"
        />
        <MiniStat
          label="PRs merged"
          value={collaboration.prsMerged}
          icon={<GitMerge className="size-4" />}
          accent="text-accent-2"
        />
        <MiniStat
          label="Code reviews"
          value={data.activity.reviews}
          icon={<Users className="size-4" />}
          accent="text-pink"
        />
        <MiniStat
          label="Issues closed"
          value={collaboration.issuesClosed}
          icon={<MessageSquare className="size-4" />}
          accent="text-amber"
        />
      </div>

      {collaboration.mergeRate !== null ? (
        <div className="glass mt-4 rounded-2xl p-4">
          <div className="flex items-baseline justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              Merge rate of your PRs
            </p>
            <p className="text-xl font-semibold tabular-nums text-gradient">
              {formatPercent(collaboration.mergeRate, 0)}
            </p>
          </div>
          <div className="mt-2">
            <AnimatedBar
              percent={Math.min(100, collaboration.mergeRate * 100)}
              trigger="mount"
              delay={0.2}
              trackClassName="h-2 bg-surface-3"
            />
          </div>
          <p className="mt-2 text-xs text-muted-2">
            {formatNumber(collaboration.prsCreatedMerged)} of {formatNumber(collaboration.prsCreated)}{" "}
            pull requests opened in this period have been merged.
          </p>
        </div>
      ) : null}
    </SlideFrame>
  );
}

function StreakSlide({ data }: { data: WrappedData }) {
  const { streaks } = data;

  return (
    <SlideFrame
      eyebrow="Your coding streak"
      title={
        streaks.longest > 0 ? (
          <>
            {streaks.longest} days. <span className="text-gradient-warm">Unbroken.</span>
          </>
        ) : (
          "Streaks start with a single day"
        )
      }
      subtitle={
        streaks.longestStart && streaks.longestEnd
          ? `Your longest run lasted from ${streaks.longestStart} to ${streaks.longestEnd}.`
          : "A quiet period — the next one is yours to shape."
      }
      source="direct"
      method="Consecutive days with at least one contribution on your GitHub contribution graph."
    >
      <div className="mx-auto w-full max-w-md">
        <div className="glass flex items-center gap-5 rounded-2xl p-6">
          <div className="inline-flex rounded-2xl border border-danger/30 bg-danger/10 p-3.5">
            <Flame className="size-8 text-danger" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <p className="text-3xl font-semibold tabular-nums">
              <StatValue value={streaks.longest} />
              <span className="ml-1.5 text-base font-normal text-muted">day streak</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              {formatNumber(streaks.activeDays)} active days ·{" "}
              {formatNumber(streaks.zeroDays)} quiet days
            </p>
          </div>
        </div>

        {streaks.busiestDay ? (
          <div className="glass mt-4 rounded-2xl p-5 text-left">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              Biggest single day
            </p>
            <p className="mt-1.5 text-lg font-semibold">
              {streaks.busiestDay.date}
              <span className="ml-2 text-sm font-normal text-muted">
                {formatNumber(streaks.busiestDay.count)} contributions
              </span>
            </p>
          </div>
        ) : null}
      </div>
    </SlideFrame>
  );
}

function PersonalitySlide({ data }: { data: WrappedData }) {
  const { personality } = data;

  return (
    <SlideFrame
      eyebrow="Your developer personality"
      title={<span className="text-gradient">{personality.title}</span>}
      subtitle={personality.description}
      source="derived"
      method="A transparent rule set applied to your own numbers — expand “How is this calculated?” on the summary slide to see every rule."
    >
      <div className="mx-auto w-full max-w-md">
        <Badge variant="shine" className="px-3 py-1 text-xs font-bold">
          {personality.tagline}
        </Badge>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {personality.traits.map((trait) => (
            <div key={trait.label} className="glass rounded-2xl p-4 text-left">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted">
                {trait.label}
              </p>
              <p className="mt-1 text-sm font-semibold">{trait.value}</p>
            </div>
          ))}
        </div>

        <ul className="mt-5 space-y-1.5 text-left">
          {personality.evidence.slice(0, 3).map((line) => (
            <li key={line} className="flex items-start gap-2 text-xs leading-relaxed text-muted-2">
              <Trophy className="mt-0.5 size-3.5 shrink-0 text-amber" aria-hidden="true" />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </SlideFrame>
  );
}

function SummarySlide({ data }: { data: WrappedData }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-6">
      <div className="w-full max-w-md">
        <div className="mb-3 text-center sm:mb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50 sm:text-[11px]">
            Your yearly summary
          </p>
          <h2 className="mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">
            Worth sharing, isn&apos;t it?
          </h2>
        </div>
        <SummaryCard data={data} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */

export interface StorySlide {
  id: string;
  label: string;
  content: React.ReactNode;
}

export function buildSlides(data: WrappedData): StorySlide[] {
  return [
    { id: "intro", label: "Your year in code", content: <IntroSlide data={data} /> },
    { id: "activity", label: "Developer activity", content: <ActivitySlide data={data} /> },
    { id: "journey", label: "Coding journey", content: <JourneySlide data={data} /> },
    { id: "month", label: "Most productive month", content: <MonthSlide data={data} /> },
    { id: "language", label: "Favourite language", content: <LanguageSlide data={data} /> },
    { id: "repos", label: "Repository highlights", content: <ReposSlide data={data} /> },
    { id: "collab", label: "Collaboration stats", content: <CollaborationSlide data={data} /> },
    { id: "streak", label: "Coding streak", content: <StreakSlide data={data} /> },
    { id: "personality", label: "Developer personality", content: <PersonalitySlide data={data} /> },
    { id: "summary", label: "Yearly summary", content: <SummarySlide data={data} /> },
  ];
}
