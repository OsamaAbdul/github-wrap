/**
 * Aggregation layer — turns raw GitHub responses into the `WrappedData`
 * model. Pure functions only: no I/O, fully unit-testable, and every derived
 * number documents its formula.
 */

import {
  MONTH_LABELS,
  MONTH_LABELS_SHORT,
  WEEKDAY_LABELS,
  WEEKDAY_LABELS_SHORT,
  type ResolvedPeriod,
} from "./period";
import { derivePersonality } from "./personality";
import type {
  ActivityTotals,
  CalendarDay,
  CollaborationStats,
  Insight,
  LanguageProfile,
  LanguageStat,
  MonthlyPoint,
  RepoHighlight,
  StarsInfo,
  StreakInfo,
  Trends,
  WeekdayPoint,
  WeeklyPoint,
  WrappedData,
  WrappedPeriod,
  WrappedProfile,
} from "./types";
import type { RawGitHubData, RepoActivity } from "../github/fetchers";

const DAY_MS = 24 * 60 * 60 * 1000;
const UNKNOWN_LANGUAGE_COLOR = "#8b949e";

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function toUtcMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

function isoWeekOf(date: string): { key: string; label: string } {
  const d = new Date(toUtcMs(date));
  const weekdayIndex = (d.getUTCDay() + 6) % 7; // Monday = 0
  const thursday = new Date(d.getTime());
  thursday.setUTCDate(d.getUTCDate() - weekdayIndex + 3);
  const isoYear = thursday.getUTCFullYear();
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4));
  const firstThursdayIndex = (firstThursday.getUTCDay() + 6) % 7;
  const firstMonday = new Date(firstThursday.getTime());
  firstMonday.setUTCDate(firstThursday.getUTCDate() - firstThursdayIndex);
  const week =
    1 + Math.round((thursday.getTime() - firstMonday.getTime()) / (7 * DAY_MS));
  return { key: `${isoYear}-W${pad(week)}`, label: `W${week}` };
}

function computeStreaks(days: CalendarDay[]): StreakInfo {
  let longest = 0;
  let longestStart: string | null = null;
  let longestEnd: string | null = null;
  let current = 0;
  let currentStart: string | null = null;
  let runActive = false;

  let gap = 0;
  let longestGap = 0;
  let gapStart: string | null = null;
  let longestGapStart: string | null = null;
  let gapActive = false;

  let previousMs: number | null = null;

  for (const day of days) {
    const ms = toUtcMs(day.date);
    const nextDay = previousMs !== null && ms - previousMs === DAY_MS;
    previousMs = ms;

    if (day.count > 0) {
      gap = 0;
      gapActive = false;
      // A streak continues only when the previous calendar day was also active.
      if (nextDay && runActive) {
        current += 1;
      } else {
        current = 1;
        currentStart = day.date;
        runActive = true;
      }
      if (current > longest) {
        longest = current;
        longestStart = currentStart;
        longestEnd = day.date;
      }
    } else {
      current = 0;
      runActive = false;
      if (nextDay && gapActive) {
        gap += 1;
      } else {
        gap = 1;
        gapStart = day.date;
        gapActive = true;
      }
      if (gap > longestGap) {
        longestGap = gap;
        longestGapStart = gapStart;
      }
    }
  }

  const active = days.filter((day) => day.count > 0);
  const topDays = [...active]
    .sort((a, b) => b.count - a.count || a.date.localeCompare(b.date))
    .slice(0, 5);

  return {
    longest,
    longestStart,
    longestEnd,
    longestGap,
    longestGapStart,
    busiestDay: topDays[0] ?? null,
    topDays,
    activeDays: active.length,
    zeroDays: days.length - active.length,
  };
}

function computeTrends(days: CalendarDay[]): Trends {
  const monthBuckets = new Map<string, { total: number; year: number; month: number }>();
  const weekBuckets = new Map<string, { total: number }>();
  const weekdayTotals = new Array<number>(7).fill(0);

  for (const day of days) {
    const year = Number(day.date.slice(0, 4));
    const month = Number(day.date.slice(5, 7)) - 1;
    const monthKey = `${year}-${pad(month + 1)}`;
    const monthBucket = monthBuckets.get(monthKey) ?? { total: 0, year, month };
    monthBucket.total += day.count;
    monthBuckets.set(monthKey, monthBucket);

    const week = isoWeekOf(day.date);
    const weekBucket = weekBuckets.get(week.key) ?? { total: 0 };
    weekBucket.total += day.count;
    weekBuckets.set(week.key, { total: weekBucket.total });

    weekdayTotals[day.weekday] += day.count;
  }

  const years = new Set([...monthBuckets.values()].map((bucket) => bucket.year));
  const spansYears = years.size > 1;

  const monthly: MonthlyPoint[] = [...monthBuckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, bucket]) => ({
      key,
      label: `${MONTH_LABELS[bucket.month]} ${bucket.year}`,
      labelShort: spansYears
        ? `${MONTH_LABELS_SHORT[bucket.month]} '${String(bucket.year).slice(2)}`
        : MONTH_LABELS_SHORT[bucket.month],
      total: bucket.total,
    }));

  const weekly: WeeklyPoint[] = [...weekBuckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, bucket]) => ({
      key,
      label: key.split("-")[1] ?? key,
      total: bucket.total,
    }));

  const weekday: WeekdayPoint[] = weekdayTotals.map((total, index) => ({
    index,
    label: WEEKDAY_LABELS[index],
    labelShort: WEEKDAY_LABELS_SHORT[index],
    total,
  }));

  const mostActiveMonth =
    monthly.reduce<MonthlyPoint | null>(
      (best, point) => (point.total > (best?.total ?? -1) ? point : best),
      null,
    ) ?? null;

  const mostActiveWeekday =
    weekday.reduce<WeekdayPoint | null>(
      (best, point) => (point.total > (best?.total ?? -1) ? point : best),
      null,
    ) ?? null;

  const total = weekdayTotals.reduce((sum, value) => sum + value, 0);
  const weekendShare = total > 0 ? (weekdayTotals[0] + weekdayTotals[6]) / total : 0;

  return {
    monthly,
    weekly,
    weekday,
    mostActiveMonth,
    mostActiveWeekday,
    weekendShare,
  };
}

function computeLanguages(repositories: RepoActivity[]): LanguageProfile {
  const weights = new Map<string, { name: string; color: string; weight: number }>();
  let coverage = 0;

  for (const repo of repositories) {
    // Weight = commit contributions made to that repository.
    const commits = repo.commits;
    if (commits <= 0) continue;
    coverage += 1;

    if (repo.languages.length > 0 && repo.languageTotalSize > 0) {
      for (const language of repo.languages) {
        const entry = weights.get(language.name) ?? {
          name: language.name,
          color: language.color ?? UNKNOWN_LANGUAGE_COLOR,
          weight: 0,
        };
        entry.weight += commits * (language.size / repo.languageTotalSize);
        weights.set(language.name, entry);
      }
    } else if (repo.primaryLanguage) {
      const entry = weights.get(repo.primaryLanguage.name) ?? {
        name: repo.primaryLanguage.name,
        color: repo.primaryLanguage.color ?? UNKNOWN_LANGUAGE_COLOR,
        weight: 0,
      };
      entry.weight += commits;
      weights.set(entry.name, entry);
    }
  }

  const totalWeight = [...weights.values()].reduce((sum, entry) => sum + entry.weight, 0);

  const languages: LanguageStat[] =
    totalWeight > 0
      ? [...weights.values()]
          .sort((a, b) => b.weight - a.weight)
          .map((entry) => ({
            name: entry.name,
            color: entry.color,
            percent: entry.weight / totalWeight,
            weight: entry.weight,
          }))
      : [];

  return {
    languages,
    coverage,
    method:
      languages.length > 0
        ? `Estimated: each repository's language mix (by bytes, GitHub language stats) weighted by your ${coverage} commit-bearing ${coverage === 1 ? "repository" : "repositories"} in this period.`
        : "Not enough commit-to-repository data in this period to estimate a language mix.",
  };
}

function computeRepoHighlights(repositories: RepoActivity[]): {
  highlights: RepoHighlight[];
  totalActivity: number;
} {
  const scored = repositories
    .map((repo) => ({
      repo,
      activity: repo.commits + 3 * repo.pullRequests + 2 * repo.issues,
    }))
    .filter((entry) => entry.activity > 0)
    .sort((a, b) => b.activity - a.activity || b.repo.commits - a.repo.commits);

  const totalActivity = scored.reduce((sum, entry) => sum + entry.activity, 0);

  const highlights: RepoHighlight[] = scored.slice(0, 8).map(({ repo, activity }) => ({
    nameWithOwner: repo.nameWithOwner,
    url: repo.url,
    commits: repo.commits,
    pullRequests: repo.pullRequests,
    issues: repo.issues,
    activity,
    shareOfActivity: totalActivity > 0 ? activity / totalActivity : 0,
    stars: repo.stargazerCount,
    language: repo.primaryLanguage?.name ?? null,
    languageColor: repo.primaryLanguage?.color ?? UNKNOWN_LANGUAGE_COLOR,
    isFork: repo.isFork,
    isOwned: repo.isOwned,
  }));

  return { highlights, totalActivity };
}

function computeStars(profile: RawGitHubData["profile"]): StarsInfo {
  const owned = profile.ownedRepos;
  const totalStars = owned.reduce((sum, repo) => sum + repo.stargazerCount, 0);
  const most = owned.reduce<(typeof owned)[number] | null>(
    (best, repo) => (repo.stargazerCount > (best?.stargazerCount ?? -1) ? repo : best),
    null,
  );

  return {
    totalStars,
    scope: `Across ${owned.length} of your owned ${owned.length === 1 ? "repositories" : "repositories"}`,
    mostStarred: most
      ? {
          nameWithOwner: most.nameWithOwner,
          url: most.url,
          stars: most.stargazerCount,
          language: most.primaryLanguage?.name ?? null,
          languageColor: most.primaryLanguage?.color ?? UNKNOWN_LANGUAGE_COLOR,
        }
      : null,
  };
}

function round(value: number, digits = 1): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function aggregate(raw: RawGitHubData, period: ResolvedPeriod): WrappedData {
  // GitHub pads contribution weeks outside the window — keep only real days.
  const days: CalendarDay[] = raw.contributions.days
    .filter((day) => day.date >= period.searchFrom && day.date <= period.searchTo)
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalContributions = days.reduce((sum, day) => sum + day.count, 0);
  const activeDays = days.filter((day) => day.count > 0).length;

  const activity: ActivityTotals = {
    totalContributions,
    commits: raw.contributions.totals.commits,
    pullRequests: raw.contributions.totals.pullRequests,
    issues: raw.contributions.totals.issues,
    reviews: raw.contributions.totals.reviews,
    repositoriesCreated: raw.contributions.totals.repositoriesCreated,
    restrictedContributions: raw.contributions.restrictedContributionsCount,
    activeDays,
    averagePerActiveDay: activeDays > 0 ? round(totalContributions / activeDays) : 0,
    averagePerDay: period.totalDays > 0 ? round(totalContributions / period.totalDays) : 0,
  };

  const streaks = computeStreaks(days);
  const trends = computeTrends(days);
  const languages = computeLanguages(raw.repositories);
  const { highlights } = computeRepoHighlights(raw.repositories);
  const stars = computeStars(raw.profile);

  const search = raw.search;
  const mergeRate =
    search.available && search.prsCreated && search.prsCreatedMerged !== null
      ? search.prsCreatedMerged / search.prsCreated
      : null;

  const collaboration: CollaborationStats = {
    available: search.available,
    prsCreated: search.prsCreated,
    prsCreatedMerged: search.prsCreatedMerged,
    prsMerged: search.prsMerged,
    prsClosed: search.prsClosed,
    issuesOpened: search.issuesOpened,
    issuesClosed: search.issuesClosed,
    prsReviewed: search.prsReviewed,
    mergeRate,
  };

  const profile: WrappedProfile = {
    login: raw.profile.login,
    name: raw.profile.name,
    avatarUrl: raw.profile.avatarUrl,
    url: raw.profile.url,
    bio: raw.profile.bio,
    company: raw.profile.company,
    location: raw.profile.location,
    websiteUrl: raw.profile.websiteUrl,
    createdAt: raw.profile.createdAt,
    followers: raw.profile.followers,
    following: raw.profile.following,
    ownedRepoTotal: raw.profile.ownedRepoTotal,
    publicRepos: raw.profile.publicRepos,
    publicGists: raw.profile.publicGists,
  };

  const wrappedPeriod: WrappedPeriod = {
    id: period.id,
    label: period.label,
    range: period.range,
    kind: period.kind,
    totalDays: period.totalDays,
    from: period.fromISO,
    to: period.toISO,
  };

  const personality = derivePersonality({
    activeDays,
    totalDays: period.totalDays,
    longestStreak: streaks.longest,
    totalContributions,
    commits: activity.commits,
    pullRequests: search.prsCreated,
    reviews: activity.reviews,
    issues: search.issuesOpened,
    topLanguage: languages.languages[0]?.name ?? null,
    weekendShare: trends.weekendShare,
    mostActiveWeekday: trends.mostActiveWeekday?.label ?? null,
    topRepoShare: highlights[0]?.shareOfActivity ?? 0,
    ownedRepoTotal: raw.profile.ownedRepoTotal,
  });

  const insights = buildInsights({
    activity,
    streaks,
    trends,
    collaboration,
    languages,
    highlights,
    stars,
    totalDays: period.totalDays,
  });

  const notices = [...raw.notices];
  if (period.kind === "calendar-year" && period.to.getTime() < Date.UTC(Number(period.label), 11, 31)) {
    notices.push("This period is still in progress — numbers will keep growing until year end.");
  }

  return {
    generatedAt: raw.fetchedAt,
    period: wrappedPeriod,
    profile,
    activity,
    calendar: { days, total: totalContributions },
    streaks,
    trends,
    collaboration,
    languages,
    repositories: highlights,
    stars,
    personality,
    insights,
    notices,
  };
}

function buildInsights(input: {
  activity: ActivityTotals;
  streaks: StreakInfo;
  trends: Trends;
  collaboration: CollaborationStats;
  languages: LanguageProfile;
  highlights: RepoHighlight[];
  stars: StarsInfo;
  totalDays: number;
}): Insight[] {
  const { activity, streaks, trends, collaboration, languages, highlights, stars, totalDays } = input;
  const insights: Insight[] = [];

  if (trends.mostActiveWeekday) {
    insights.push({
      id: "weekday",
      label: "Most productive day",
      value: trends.mostActiveWeekday.label,
      detail: `${trends.mostActiveWeekday.total} contributions landed on ${trends.mostActiveWeekday.label}s in this period.`,
      source: "derived",
    });
  }

  if (trends.mostActiveMonth) {
    insights.push({
      id: "month",
      label: "Most productive month",
      value: trends.mostActiveMonth.label,
      detail: `${trends.mostActiveMonth.total} contributions — your strongest month in this period.`,
      source: "derived",
    });
  }

  insights.push({
    id: "rhythm",
    label: "Your rhythm",
    value: `${activity.activeDays} active ${activity.activeDays === 1 ? "day" : "days"}`,
    detail: `You contributed on ${activity.activeDays} of ${totalDays} days, averaging ${activity.averagePerActiveDay} contributions per active day.`,
    source: "derived",
  });

  if (streaks.busiestDay) {
    insights.push({
      id: "busiest-day",
      label: "Biggest single day",
      value: streaks.busiestDay.date,
      detail: `${streaks.busiestDay.count} contributions in one day.`,
      source: "direct",
    });
  }

  insights.push({
    id: "weekend",
    label: "Weekend share",
    value: `${Math.round(trends.weekendShare * 100)}%`,
    detail:
      trends.weekendShare >= 0.3
        ? "A meaningful slice of your work happens on weekends."
        : "Most of your work lands on weekdays.",
    source: "derived",
  });

  if (collaboration.available && collaboration.mergeRate !== null && collaboration.prsCreated) {
    insights.push({
      id: "merge-rate",
      label: "PR merge rate",
      value: `${Math.round(collaboration.mergeRate * 100)}%`,
      detail: `${collaboration.prsCreatedMerged} of the ${collaboration.prsCreated} pull requests you opened in this period have been merged.`,
      source: "derived",
    });
  }

  if (languages.languages[0]) {
    insights.push({
      id: "language",
      label: "Primary language",
      value: languages.languages[0].name,
      detail: `${Math.round(languages.languages[0].percent * 100)}% of your weighted language usage. ${languages.method}`,
      source: "derived",
    });
  }

  if (highlights[0]) {
    insights.push({
      id: "top-repo",
      label: "Home repository",
      value: highlights[0].nameWithOwner,
      detail: `${Math.round(highlights[0].shareOfActivity * 100)}% of your repository activity in this period went here.`,
      source: "derived",
    });
  }

  if (stars.mostStarred) {
    insights.push({
      id: "most-starred",
      label: "Most-starred repository",
      value: stars.mostStarred.nameWithOwner,
      detail: `${stars.mostStarred.stars} stars. ${stars.scope}.`,
      source: "direct",
    });
  }

  return insights;
}
