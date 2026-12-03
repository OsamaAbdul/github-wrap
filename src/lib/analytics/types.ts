/**
 * Aggregated, presentation-ready model for the Wrapped experience.
 *
 * Every metric is explicitly typed as either:
 *  - `direct`  — returned verbatim by a GitHub API response
 *  - `derived` — computed by us from direct values (formula documented)
 * so the UI can label provenance honestly and nothing is ever fabricated.
 */

import type { PeriodKind } from "./period";

export type MetricSource = "direct" | "derived";

export interface WrappedPeriod {
  id: string;
  label: string;
  range: string;
  kind: PeriodKind;
  totalDays: number;
  from: string;
  to: string;
}

export interface WrappedProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  websiteUrl: string | null;
  createdAt: string;
  followers: number;
  following: number;
  /** Total repositories owned by the account (public + private when visible). */
  ownedRepoTotal: number;
  /** Public repository count from the REST API (`null` when unavailable). */
  publicRepos: number | null;
  publicGists: number | null;
}

export interface ActivityTotals {
  /** All contribution types on the GitHub contribution graph. */
  totalContributions: number;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  repositoriesCreated: number;
  /** Contributions GitHub counted in private repositories. */
  restrictedContributions: number;
  activeDays: number;
  averagePerActiveDay: number;
  averagePerDay: number;
}

export interface CalendarDay {
  date: string;
  count: number;
  weekday: number;
}

export interface StreakInfo {
  longest: number;
  longestStart: string | null;
  longestEnd: string | null;
  /** Longest run of zero-contribution days inside the period. */
  longestGap: number;
  longestGapStart: string | null;
  busiestDay: CalendarDay | null;
  topDays: CalendarDay[];
  activeDays: number;
  zeroDays: number;
}

export interface MonthlyPoint {
  key: string;
  label: string;
  labelShort: string;
  total: number;
}

export interface WeeklyPoint {
  key: string;
  label: string;
  total: number;
}

export interface WeekdayPoint {
  index: number;
  label: string;
  labelShort: string;
  total: number;
}

export interface Trends {
  monthly: MonthlyPoint[];
  weekly: WeeklyPoint[];
  weekday: WeekdayPoint[];
  mostActiveMonth: MonthlyPoint | null;
  mostActiveWeekday: WeekdayPoint | null;
  weekendShare: number;
}

export interface CollaborationStats {
  available: boolean;
  prsCreated: number | null;
  prsCreatedMerged: number | null;
  prsMerged: number | null;
  prsClosed: number | null;
  issuesOpened: number | null;
  issuesClosed: number | null;
  prsReviewed: number | null;
  /** Of the PRs you opened in this period, the share that were merged. */
  mergeRate: number | null;
}

export interface LanguageStat {
  name: string;
  color: string;
  /** 0–1 share of weighted language usage. */
  percent: number;
  weight: number;
}

export interface LanguageProfile {
  languages: LanguageStat[];
  method: string;
  /** How many repositories fed the calculation. */
  coverage: number;
}

export interface RepoHighlight {
  nameWithOwner: string;
  url: string;
  commits: number;
  pullRequests: number;
  issues: number;
  /** Weighted activity score: commits + 3×PRs + 2×issues. */
  activity: number;
  shareOfActivity: number;
  stars: number;
  language: string | null;
  languageColor: string | null;
  isFork: boolean;
  isOwned: boolean;
}

export interface StarsInfo {
  totalStars: number;
  scope: string;
  mostStarred: {
    nameWithOwner: string;
    url: string;
    stars: number;
    language: string | null;
    languageColor: string | null;
  } | null;
}

export interface Personality {
  title: string;
  tagline: string;
  description: string;
  traits: Array<{ label: string; value: string }>;
  /** The real numbers behind the verdict — shown in the UI for transparency. */
  evidence: string[];
}

export interface Insight {
  id: string;
  label: string;
  value: string;
  detail: string;
  source: MetricSource;
}

export interface WrappedData {
  generatedAt: string;
  period: WrappedPeriod;
  profile: WrappedProfile;
  activity: ActivityTotals;
  calendar: { days: CalendarDay[]; total: number };
  streaks: StreakInfo;
  trends: Trends;
  collaboration: CollaborationStats;
  languages: LanguageProfile;
  repositories: RepoHighlight[];
  stars: StarsInfo;
  personality: Personality;
  insights: Insight[];
  notices: string[];
}
