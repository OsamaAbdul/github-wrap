/**
 * GitHub GraphQL documents + response types.
 * Each query is intentionally small so the whole pipeline stays well inside
 * GitHub's GraphQL rate limit (5,000 points/hour per user token).
 */

export const CONTRIBUTIONS_QUERY = /* GraphQL */ `
  query WrappedContributions($from: DateTime!, $to: DateTime!) {
    viewer {
      login
      contributionsCollection(from: $from, to: $to) {
        startedAt
        endedAt
        hasAnyContributions
        restrictedContributionsCount
        totalCommitContributions
        totalIssueContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        totalRepositoryContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
            }
          }
        }
        commitContributionsByRepository(maxRepositories: 25) {
          repository {
            ...WrappedRepoFields
          }
          contributions {
            totalCount
          }
        }
        pullRequestContributionsByRepository(maxRepositories: 25) {
          repository {
            ...WrappedRepoFields
          }
          contributions {
            totalCount
          }
        }
        issueContributionsByRepository(maxRepositories: 25) {
          repository {
            ...WrappedRepoFields
          }
          contributions {
            totalCount
          }
        }
      }
    }
  }

  fragment WrappedRepoFields on Repository {
    nameWithOwner
    url
    isFork
    stargazerCount
    primaryLanguage {
      name
      color
    }
    languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
      totalSize
      edges {
        size
        node {
          name
          color
        }
      }
    }
  }
`;

export const PROFILE_QUERY = /* GraphQL */ `
  query WrappedProfile($after: String) {
    viewer {
      login
      name
      bio
      company
      location
      websiteUrl
      createdAt
      avatarUrl
      followers {
        totalCount
      }
      following {
        totalCount
      }
      repositories(
        first: 100
        after: $after
        affiliations: [OWNER]
        orderBy: { field: CREATED_AT, direction: DESC }
      ) {
        totalCount
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          nameWithOwner
          url
          description
          stargazerCount
          isFork
          createdAt
          updatedAt
          primaryLanguage {
            name
            color
          }
        }
      }
    }
  }
`;

/* -------------------------------------------------------------------------
 * Search queries.
 * `search { issueCount }` returns the exact number of matching items — unlike
 * iterating results it is not subject to the 1,000-item search cap.
 * ---------------------------------------------------------------------- */

export type SearchCountKey =
  | "prsCreated"
  | "prsCreatedMerged"
  | "prsMerged"
  | "prsClosed"
  | "issuesOpened"
  | "issuesClosed"
  | "prsReviewed";

export function buildSearchQuery(key: SearchCountKey, login: string, from: string, to: string): string {
  const range = `${from}..${to}`;

  switch (key) {
    case "prsCreated":
      return `author:${login} type:pr created:${range}`;
    case "prsCreatedMerged":
      return `author:${login} type:pr created:${range} is:merged`;
    case "prsMerged":
      return `author:${login} type:pr merged:${range}`;
    case "prsClosed":
      return `author:${login} type:pr closed:${range}`;
    case "issuesOpened":
      return `author:${login} type:issue created:${range}`;
    case "issuesClosed":
      return `author:${login} type:issue closed:${range}`;
    case "prsReviewed":
      return `reviewed-by:${login} type:pr updated:${range}`;
  }
}

export const SEARCH_COUNT_QUERY = /* GraphQL */ `
  query WrappedSearchCount($query: String!) {
    search(query: $query, type: ISSUE, first: 1) {
      issueCount
    }
  }
`;

/* ---------------------------------------------------------------------- */
/* Response types                                                         */
/* ---------------------------------------------------------------------- */

export interface GraphQLError extends Error {
  kind: string;
}

export interface LanguageShareRaw {
  name: string;
  color: string | null;
  size: number;
}

export interface RepoRefRaw {
  nameWithOwner: string;
  url: string;
  isFork: boolean;
  stargazerCount: number;
  primaryLanguage: { name: string; color: string | null } | null;
  languages: LanguageShareRaw[];
  languageTotalSize: number;
}

export interface RepoContributionRaw {
  repository: Omit<RepoRefRaw, "languages" | "languageTotalSize"> & {
    languages: {
      totalSize: number;
      edges: Array<{ size: number; node: { name: string; color: string | null } }> | null;
    } | null;
  };
  contributions: { totalCount: number };
}

export interface ContributionsRaw {
  startedAt: string;
  endedAt: string;
  hasAnyContributions: boolean;
  restrictedContributionsCount: number;
  totalCommitContributions: number;
  totalIssueContributions: number;
  totalPullRequestContributions: number;
  totalPullRequestReviewContributions: number;
  totalRepositoryContributions: number;
  contributionCalendar: {
    totalContributions: number;
    weeks: Array<{
      contributionDays: Array<{
        date: string;
        contributionCount: number;
        weekday: number;
      }>;
    }>;
  };
  commitContributionsByRepository: RepoContributionRaw[];
  pullRequestContributionsByRepository: RepoContributionRaw[];
  issueContributionsByRepository: RepoContributionRaw[];
}

export interface ProfileRaw {
  login: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  websiteUrl: string | null;
  createdAt: string;
  avatarUrl: string;
  followers: { totalCount: number };
  following: { totalCount: number };
  repositories: {
    totalCount: number;
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: Array<{
      nameWithOwner: string;
      url: string;
      description: string | null;
      stargazerCount: number;
      isFork: boolean;
      createdAt: string;
      updatedAt: string;
      primaryLanguage: { name: string; color: string | null } | null;
    } | null> | null;
  };
}

export interface RestUserRaw {
  login: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
  type: string;
}
