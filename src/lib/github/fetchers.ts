/**
 * Data collection layer.
 *
 * Pulls everything needed for a Wrapped summary in a handful of parallel
 * GitHub API calls, normalises it into provider-agnostic raw structures and
 * degrades gracefully: only a failure of the contribution graph itself is
 * fatal — everything else reports "unavailable" instead of guessing.
 */

import type { AppSession } from "@/lib/session";
import type { ResolvedPeriod } from "@/lib/analytics/period";
import { cached } from "@/lib/cache";
import { GitHubApiError, githubGraphql, githubRest } from "./client";
import {
  buildSearchQuery,
  CONTRIBUTIONS_QUERY,
  PROFILE_QUERY,
  SEARCH_COUNT_QUERY,
  type ContributionsRaw,
  type ProfileRaw,
  type RepoContributionRaw,
  type RestUserRaw,
  type SearchCountKey,
} from "./queries";

const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_REPO_PAGES = 5; // up to 500 owned repositories

/* ---------------------------------------------------------------------- */
/* Raw (normalised) shapes                                                 */
/* ---------------------------------------------------------------------- */

export interface LanguageShare {
  name: string;
  color: string | null;
  size: number;
}

export interface RepoActivity {
  nameWithOwner: string;
  url: string;
  isFork: boolean;
  isOwned: boolean;
  stargazerCount: number;
  primaryLanguage: { name: string; color: string | null } | null;
  languages: LanguageShare[];
  languageTotalSize: number;
  commits: number;
  pullRequests: number;
  issues: number;
}

export interface OwnedRepoRaw {
  nameWithOwner: string;
  url: string;
  description: string | null;
  stargazerCount: number;
  isFork: boolean;
  createdAt: string;
  primaryLanguage: { name: string; color: string | null } | null;
}

export interface RawProfile {
  login: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  websiteUrl: string | null;
  createdAt: string;
  avatarUrl: string;
  url: string;
  followers: number;
  following: number;
  ownedRepoTotal: number;
  publicRepos: number | null;
  publicGists: number | null;
  ownedRepos: OwnedRepoRaw[];
  ownedReposTruncated: boolean;
}

export interface RawContributions {
  hasAnyContributions: boolean;
  restrictedContributionsCount: number;
  totals: {
    commits: number;
    pullRequests: number;
    issues: number;
    reviews: number;
    repositoriesCreated: number;
  };
  days: Array<{ date: string; count: number; weekday: number }>;
}

/** Per-repository contribution lists, merged into `RepoActivity` downstream. */
interface RepoCollections {
  commits: RepoContributionRaw[];
  pullRequests: RepoContributionRaw[];
  issues: RepoContributionRaw[];
}

interface ContributionsFetch {
  contributions: RawContributions;
  repoCollections: RepoCollections;
}

export interface RawSearchCounts {
  available: boolean;
  prsCreated: number | null;
  prsCreatedMerged: number | null;
  prsMerged: number | null;
  prsClosed: number | null;
  issuesOpened: number | null;
  issuesClosed: number | null;
  prsReviewed: number | null;
}

export interface RawGitHubData {
  fetchedAt: string;
  profile: RawProfile;
  contributions: RawContributions;
  repositories: RepoActivity[];
  search: RawSearchCounts;
  /** Notes shown in the methodology section. */
  notices: string[];
}

export class WrappedDataError extends Error {
  readonly userMessage: string;
  readonly cause?: unknown;

  constructor(userMessage: string, cause?: unknown) {
    super(userMessage);
    this.name = "WrappedDataError";
    this.userMessage = userMessage;
    this.cause = cause;
  }
}

function describeError(error: unknown): string {
  if (error instanceof GitHubApiError) return error.toUserMessage();
  return "Something went wrong while loading your GitHub data.";
}

/* ---------------------------------------------------------------------- */
/* Fetchers                                                                */
/* ---------------------------------------------------------------------- */

async function fetchContributions(
  token: string,
  period: ResolvedPeriod,
): Promise<ContributionsFetch> {
  const data = await githubGraphql<{ viewer: { contributionsCollection: ContributionsRaw } }>(
    CONTRIBUTIONS_QUERY,
    { from: period.fromISO, to: period.toISO },
    token,
  );

  const collection = data.viewer.contributionsCollection;
  const days = collection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((day) => ({ date: day.date, count: day.contributionCount, weekday: day.weekday }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    contributions: {
      hasAnyContributions: collection.hasAnyContributions,
      restrictedContributionsCount: collection.restrictedContributionsCount,
      totals: {
        commits: collection.totalCommitContributions,
        pullRequests: collection.totalPullRequestContributions,
        issues: collection.totalIssueContributions,
        reviews: collection.totalPullRequestReviewContributions,
        repositoriesCreated: collection.totalRepositoryContributions,
      },
      days,
    },
    repoCollections: {
      commits: collection.commitContributionsByRepository ?? [],
      pullRequests: collection.pullRequestContributionsByRepository ?? [],
      issues: collection.issueContributionsByRepository ?? [],
    },
  };
}

function normaliseLanguages(
  languages: RepoContributionRaw["repository"]["languages"],
): { languages: LanguageShare[]; totalSize: number } {
  const edges = languages?.edges ?? [];
  const shares: LanguageShare[] = edges
    .filter((edge) => edge.size > 0)
    .map((edge) => ({ name: edge.node.name, color: edge.node.color, size: edge.size }));
  return { languages: shares, totalSize: languages?.totalSize ?? 0 };
}

function buildRepoActivity(
  collections: {
    commits: RepoContributionRaw[];
    pullRequests: RepoContributionRaw[];
    issues: RepoContributionRaw[];
  },
  ownedNames: Set<string>,
): RepoActivity[] {
  const map = new Map<string, RepoActivity>();

  const ensure = (raw: RepoContributionRaw["repository"]): RepoActivity => {
    const existing = map.get(raw.nameWithOwner);
    if (existing) return existing;
    const { languages, totalSize } = normaliseLanguages(raw.languages);
    const entry: RepoActivity = {
      nameWithOwner: raw.nameWithOwner,
      url: raw.url,
      isFork: raw.isFork,
      isOwned: ownedNames.has(raw.nameWithOwner),
      stargazerCount: raw.stargazerCount,
      primaryLanguage: raw.primaryLanguage,
      languages,
      languageTotalSize: totalSize,
      commits: 0,
      pullRequests: 0,
      issues: 0,
    };
    map.set(raw.nameWithOwner, entry);
    return entry;
  };

  for (const entry of collections.commits) ensure(entry.repository).commits += entry.contributions.totalCount;
  for (const entry of collections.pullRequests) ensure(entry.repository).pullRequests += entry.contributions.totalCount;
  for (const entry of collections.issues) ensure(entry.repository).issues += entry.contributions.totalCount;

  return [...map.values()];
}

async function fetchProfileAndOwnedRepos(token: string): Promise<RawProfile> {
  let viewer: ProfileRaw | null = null;
  const ownedNodes: NonNullable<ProfileRaw["repositories"]["nodes"]> = [];
  let truncated = false;

  let after: string | null = null;
  for (let page = 0; page < MAX_REPO_PAGES; page += 1) {
    const data: { viewer: ProfileRaw } = await githubGraphql<{ viewer: ProfileRaw }>(
      PROFILE_QUERY,
      { after },
      token,
    );
    if (!viewer) viewer = data.viewer;
    const connection: ProfileRaw["repositories"] = data.viewer.repositories;
    ownedNodes.push(...(connection.nodes ?? []));
    if (!connection.pageInfo.hasNextPage) {
      after = null;
      break;
    }
    after = connection.pageInfo.endCursor;
    if (page === MAX_REPO_PAGES - 1) truncated = true;
  }

  if (!viewer) {
    throw new GitHubApiError("GitHub returned no profile", { kind: "server", status: 200 });
  }

  return {
    login: viewer.login,
    name: viewer.name,
    bio: viewer.bio,
    company: viewer.company,
    location: viewer.location,
    websiteUrl: viewer.websiteUrl,
    createdAt: viewer.createdAt,
    avatarUrl: viewer.avatarUrl,
    url: `https://github.com/${viewer.login}`,
    followers: viewer.followers.totalCount,
    following: viewer.following.totalCount,
    ownedRepoTotal: viewer.repositories.totalCount,
    publicRepos: null,
    publicGists: null,
    ownedRepos: ownedNodes
      .filter((node): node is NonNullable<typeof node> => Boolean(node))
      .map((node) => ({
        nameWithOwner: node.nameWithOwner,
        url: node.url,
        description: node.description,
        stargazerCount: node.stargazerCount,
        isFork: node.isFork,
        createdAt: node.createdAt,
        primaryLanguage: node.primaryLanguage,
      })),
    ownedReposTruncated: truncated,
  };
}

async function fetchSearchCounts(
  token: string,
  login: string,
  period: ResolvedPeriod,
): Promise<RawSearchCounts> {
  const keys: SearchCountKey[] = [
    "prsCreated",
    "prsCreatedMerged",
    "prsMerged",
    "prsClosed",
    "issuesOpened",
    "issuesClosed",
    "prsReviewed",
  ];

  const results = await Promise.allSettled(
    keys.map(async (key) => {
      const query = buildSearchQuery(key, login, period.searchFrom, period.searchTo);
      const data = await githubGraphql<{ search: { issueCount: number } }>(
        SEARCH_COUNT_QUERY,
        { query },
        token,
      );
      return data.search.issueCount;
    }),
  );

  const counts: RawSearchCounts = {
    available: false,
    prsCreated: null,
    prsCreatedMerged: null,
    prsMerged: null,
    prsClosed: null,
    issuesOpened: null,
    issuesClosed: null,
    prsReviewed: null,
  };

  let successes = 0;
  results.forEach((result, index) => {
    const key = keys[index];
    if (result.status === "fulfilled") {
      counts[key] = result.value;
      successes += 1;
    }
  });
  counts.available = successes > 0;

  return counts;
}

/* ---------------------------------------------------------------------- */
/* Orchestrator                                                            */
/* ---------------------------------------------------------------------- */

export async function fetchWrappedRaw(
  session: AppSession,
  period: ResolvedPeriod,
): Promise<RawGitHubData> {
  return cached(`raw:${session.login}:${period.id}`, CACHE_TTL_MS, async () => {
    const [contributionsResult, profileResult, restUserResult, searchResult] =
      await Promise.allSettled([
        fetchContributions(session.accessToken, period),
        fetchProfileAndOwnedRepos(session.accessToken),
        githubRest<RestUserRaw>("/user", session.accessToken),
        fetchSearchCounts(session.accessToken, session.login, period),
      ]);

    if (contributionsResult.status === "rejected") {
      throw new WrappedDataError(describeError(contributionsResult.reason), contributionsResult.reason);
    }

    const notices: string[] = [];

    let profile: RawProfile;
    if (profileResult.status === "fulfilled") {
      profile = profileResult.value;
    } else {
      // Last-resort profile so the experience still renders.
      notices.push(
        "Your full profile could not be loaded, so some profile statistics are unavailable.",
      );
      profile = {
        login: session.login,
        name: session.name,
        bio: null,
        company: null,
        location: null,
        websiteUrl: null,
        createdAt: new Date().toISOString(),
        avatarUrl: session.image ?? "",
        url: `https://github.com/${session.login}`,
        followers: 0,
        following: 0,
        ownedRepoTotal: 0,
        publicRepos: null,
        publicGists: null,
        ownedRepos: [],
        ownedReposTruncated: false,
      };
    }

    if (restUserResult.status === "fulfilled") {
      const restUser = restUserResult.value;
      profile = {
        ...profile,
        publicRepos: restUser.public_repos,
        publicGists: restUser.public_gists,
        followers: profile.followers || restUser.followers,
        following: profile.following || restUser.following,
      };
    }

    const contributionsData = contributionsResult.value;
    const contributions = contributionsData.contributions;
    const ownedNames = new Set(profile.ownedRepos.map((repo) => repo.nameWithOwner));
    const repositories = buildRepoActivity(contributionsData.repoCollections, ownedNames);

    const search: RawSearchCounts =
      searchResult.status === "fulfilled"
        ? searchResult.value
        : {
            available: false,
            prsCreated: null,
            prsCreatedMerged: null,
            prsMerged: null,
            prsClosed: null,
            issuesOpened: null,
            issuesClosed: null,
            prsReviewed: null,
          };

    if (!search.available) {
      notices.push(
        "Pull-request and issue counts were unavailable at fetch time and are shown as “—”.",
      );
    }
    if (profile.ownedReposTruncated) {
      notices.push(
        "Repository statistics cover the 500 most recently created repositories on your account.",
      );
    }

    return {
      fetchedAt: new Date().toISOString(),
      profile,
      contributions,
      repositories,
      search,
      notices,
    };
  });
}
