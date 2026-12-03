import { describe, expect, it } from "vitest";

import { aggregate } from "@/lib/analytics/aggregate";
import { resolvePeriod } from "@/lib/analytics/period";
import type { RawGitHubData, RepoActivity } from "@/lib/github/fetchers";

const NOW = new Date("2026-01-15T12:00:00Z");
const PERIOD = resolvePeriod("year-2025", NOW);

function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

function days(entries: Array<[string, number]>) {
  return entries.map(([date, count]) => ({ date, count, weekday: weekdayOf(date) }));
}

function makeRepo(overrides: Partial<RepoActivity> = {}): RepoActivity {
  return {
    nameWithOwner: "octo/project",
    url: "https://github.com/octo/project",
    isFork: false,
    isOwned: true,
    stargazerCount: 10,
    primaryLanguage: { name: "TypeScript", color: "#3178c6" },
    languages: [],
    languageTotalSize: 0,
    commits: 0,
    pullRequests: 0,
    issues: 0,
    ...overrides,
  };
}

function makeRaw(overrides: Partial<RawGitHubData> = {}): RawGitHubData {
  return {
    fetchedAt: "2026-01-01T00:00:00.000Z",
    profile: {
      login: "octocat",
      name: "The Octocat",
      bio: null,
      company: null,
      location: null,
      websiteUrl: null,
      createdAt: "2015-05-01T00:00:00.000Z",
      avatarUrl: "https://avatars.githubusercontent.com/u/1",
      url: "https://github.com/octocat",
      followers: 100,
      following: 50,
      ownedRepoTotal: 3,
      publicRepos: 3,
      publicGists: 1,
      ownedRepos: [
        {
          nameWithOwner: "octocat/hello-world",
          url: "https://github.com/octocat/hello-world",
          description: null,
          stargazerCount: 42,
          isFork: false,
          createdAt: "2020-01-01T00:00:00.000Z",
          primaryLanguage: { name: "Ruby", color: "#701516" },
        },
        {
          nameWithOwner: "octocat/spoon-knife",
          url: "https://github.com/octocat/spoon-knife",
          description: null,
          stargazerCount: 7,
          isFork: false,
          createdAt: "2025-06-01T00:00:00.000Z",
          primaryLanguage: { name: "CSS", color: "#563d7c" },
        },
      ],
      ownedReposTruncated: false,
    },
    contributions: {
      hasAnyContributions: true,
      restrictedContributionsCount: 5,
      totals: {
        commits: 120,
        pullRequests: 12,
        issues: 8,
        reviews: 6,
        repositoriesCreated: 2,
      },
      days: [],
    },
    repositories: [],
    search: {
      available: true,
      prsCreated: 10,
      prsCreatedMerged: 4,
      prsMerged: 6,
      prsClosed: 7,
      issuesOpened: 9,
      issuesClosed: 5,
      prsReviewed: 11,
    },
    notices: [],
    ...overrides,
  };
}

describe("aggregate — streaks", () => {
  const raw = makeRaw({
    contributions: {
      ...makeRaw().contributions,
      days: days([
        ["2025-01-01", 1],
        ["2025-01-02", 3],
        ["2025-01-03", 0],
        ["2025-01-04", 1],
        ["2025-01-05", 1],
        ["2025-01-06", 2],
        ["2025-01-07", 4],
      ]),
    },
  });
  const result = aggregate(raw, PERIOD);

  it("computes the longest run of consecutive active days", () => {
    expect(result.streaks.longest).toBe(4);
    expect(result.streaks.longestStart).toBe("2025-01-04");
    expect(result.streaks.longestEnd).toBe("2025-01-07");
  });

  it("identifies the busiest day", () => {
    expect(result.streaks.busiestDay).toMatchObject({ date: "2025-01-07", count: 4 });
  });

  it("counts active and zero days", () => {
    expect(result.streaks.activeDays).toBe(6);
    expect(result.streaks.zeroDays).toBe(1);
    expect(result.streaks.longestGap).toBe(1);
  });

  it("restarts streak tracking after a zero day (regression)", () => {
    const raw = makeRaw({
      contributions: {
        ...makeRaw().contributions,
        days: days([
          ["2025-03-01", 1],
          ["2025-03-02", 1],
          ["2025-03-03", 0],
          ["2025-03-04", 1],
          ["2025-03-05", 1],
          ["2025-03-06", 1],
          ["2025-03-07", 1],
        ]),
      },
    });
    const result = aggregate(raw, PERIOD);
    expect(result.streaks.longest).toBe(4);
    expect(result.streaks.longestStart).toBe("2025-03-04");
    expect(result.streaks.longestEnd).toBe("2025-03-07");
    expect(result.streaks.longestGap).toBe(1);
    expect(result.streaks.longestGapStart).toBe("2025-03-03");
  });
});

describe("aggregate — trends", () => {
  // 2025-01-01 is a Wednesday; 2025-01-04 a Saturday; 2025-01-05 a Sunday.
  const raw = makeRaw({
    contributions: {
      ...makeRaw().contributions,
      days: days([
        ["2025-01-01", 2],
        ["2025-01-02", 2],
        ["2025-01-03", 2],
        ["2025-01-04", 5],
        ["2025-01-05", 5],
        ["2025-02-01", 1],
      ]),
    },
  });
  const result = aggregate(raw, PERIOD);

  it("buckets contributions per month and picks the strongest", () => {
    expect(result.trends.monthly).toHaveLength(2);
    expect(result.trends.mostActiveMonth).toMatchObject({ key: "2025-01", total: 16 });
    expect(result.trends.monthly[1]).toMatchObject({ key: "2025-02", total: 1 });
  });

  it("buckets per weekday and reports weekend share", () => {
    // 2025-01-04 is a Saturday (5 contributions) and 2025-02-01 another (1).
    const saturday = result.trends.weekday.find((point) => point.index === 6);
    expect(saturday?.total).toBe(6);
    expect(result.trends.mostActiveWeekday?.index).toBe(6);
    // weekend = Sat 6 + Sun 5 = 11 of the 17 total contributions
    expect(result.trends.weekendShare).toBeCloseTo(11 / 17);
  });

  it("excludes days outside the selected period", () => {
    const outside = makeRaw({
      contributions: {
        ...makeRaw().contributions,
        days: days([
          ["2024-12-31", 99],
          ["2025-01-01", 1],
        ]),
      },
    });
    const filtered = aggregate(outside, PERIOD);
    expect(filtered.calendar.days).toHaveLength(1);
    expect(filtered.calendar.total).toBe(1);
  });
});

describe("aggregate — languages", () => {
  it("weights language share by commit contributions per repository", () => {
    const raw = makeRaw({
      repositories: [
        makeRepo({
          nameWithOwner: "octocat/ts-app",
          commits: 80,
          languageTotalSize: 100,
          languages: [
            { name: "TypeScript", color: "#3178c6", size: 100 },
          ],
        }),
        makeRepo({
          nameWithOwner: "octocat/mixed",
          commits: 20,
          languageTotalSize: 100,
          languages: [
            { name: "TypeScript", color: "#3178c6", size: 50 },
            { name: "CSS", color: "#563d7c", size: 50 },
          ],
        }),
      ],
    });

    const result = aggregate(raw, PERIOD);
    const [first, second] = result.languages.languages;

    expect(first).toMatchObject({ name: "TypeScript" });
    // TS: 80*1.0 + 20*0.5 = 90 of 100 total weight
    expect(first.percent).toBeCloseTo(0.9);
    expect(second).toMatchObject({ name: "CSS" });
    expect(second.percent).toBeCloseTo(0.1);
    expect(result.languages.coverage).toBe(2);
  });

  it("reports no language mix when there are no commit-bearing repositories", () => {
    const result = aggregate(makeRaw(), PERIOD);
    expect(result.languages.languages).toHaveLength(0);
    expect(result.languages.method).toContain("Not enough");
  });
});

describe("aggregate — repositories & stars", () => {
  it("scores repositories as commits + 3×PRs + 2×issues and ranks them", () => {
    const raw = makeRaw({
      repositories: [
        makeRepo({ nameWithOwner: "octocat/a", commits: 10, pullRequests: 0, issues: 0 }),
        makeRepo({ nameWithOwner: "octocat/b", commits: 2, pullRequests: 5, issues: 1 }),
      ],
    });
    const result = aggregate(raw, PERIOD);

    expect(result.repositories[0].nameWithOwner).toBe("octocat/b");
    expect(result.repositories[0].activity).toBe(2 + 15 + 2);
    expect(result.repositories[0].shareOfActivity + result.repositories[1].shareOfActivity).toBeCloseTo(1);
  });

  it("sums stars across owned repositories and finds the most-starred one", () => {
    const result = aggregate(makeRaw(), PERIOD);
    expect(result.stars.totalStars).toBe(49);
    expect(result.stars.mostStarred?.nameWithOwner).toBe("octocat/hello-world");
  });
});

describe("aggregate — collaboration & honesty guards", () => {
  it("computes merge rate from PRs created in the period", () => {
    const result = aggregate(makeRaw(), PERIOD);
    expect(result.collaboration.mergeRate).toBeCloseTo(0.4);
  });

  it("degrades to nulls (never zeroes) when search counts are unavailable", () => {
    const raw = makeRaw({
      search: {
        available: false,
        prsCreated: null,
        prsCreatedMerged: null,
        prsMerged: null,
        prsClosed: null,
        issuesOpened: null,
        issuesClosed: null,
        prsReviewed: null,
      },
    });
    const result = aggregate(raw, PERIOD);
    expect(result.collaboration.available).toBe(false);
    expect(result.collaboration.prsCreated).toBeNull();
    expect(result.collaboration.mergeRate).toBeNull();
  });

  it("never breaks on an empty period", () => {
    const raw = makeRaw({
      contributions: {
        hasAnyContributions: false,
        restrictedContributionsCount: 0,
        totals: { commits: 0, pullRequests: 0, issues: 0, reviews: 0, repositoriesCreated: 0 },
        days: [],
      },
    });
    const result = aggregate(raw, PERIOD);
    expect(result.activity.totalContributions).toBe(0);
    expect(result.activity.activeDays).toBe(0);
    expect(result.streaks.longest).toBe(0);
    expect(result.repositories).toHaveLength(0);
    expect(result.personality.title).toBeTruthy();
    expect(result.personality.evidence.length).toBeGreaterThan(0);
  });

  it("flags periods that are still in progress", () => {
    const currentYear = resolvePeriod("year-2026", NOW);
    const result = aggregate(makeRaw(), currentYear);
    expect(result.notices.join(" ")).toContain("still in progress");
  });
});
