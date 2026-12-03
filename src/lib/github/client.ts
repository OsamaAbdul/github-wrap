/**
 * Minimal, typed GitHub API client (REST + GraphQL) with pagination,
 * timeout, retry and rate-limit awareness.
 *
 * Tokens are only ever passed in from server-side code — they are never
 * serialised into client payloads.
 */

const GITHUB_API = "https://api.github.com";
const GITHUB_GRAPHQL = `${GITHUB_API}/graphql`;
const API_VERSION = "2022-11-28";
const USER_AGENT = "github-wrapped";
const REQUEST_TIMEOUT_MS = 20_000;

export type RateLimitInfo = {
  limit: number;
  remaining: number;
  /** Epoch seconds when the primary rate limit resets. */
  reset: number;
};

export type GitHubErrorKind =
  | "auth"
  | "rate-limit"
  | "not-found"
  | "forbidden"
  | "server"
  | "network"
  | "bad-request";

export class GitHubApiError extends Error {
  readonly kind: GitHubErrorKind;
  readonly status: number;
  readonly rateLimit: RateLimitInfo | null;

  constructor(
    message: string,
    options: {
      kind: GitHubErrorKind;
      status: number;
      rateLimit?: RateLimitInfo | null;
    },
  ) {
    super(message);
    this.name = "GitHubApiError";
    this.kind = options.kind;
    this.status = options.status;
    this.rateLimit = options.rateLimit ?? null;
  }

  /** Copy safe to surface in the UI (never leaks tokens or internals). */
  toUserMessage(): string {
    switch (this.kind) {
      case "auth":
        return "GitHub rejected the connection. Please sign out and connect again.";
      case "rate-limit":
        return "GitHub's rate limit was reached. Your data will be available again shortly — try refreshing in a few minutes.";
      case "forbidden":
        return "GitHub denied access to part of your data. If you want private-repository activity, reconnect with the `repo` scope.";
      case "not-found":
        return "Some of your GitHub data could not be found.";
      case "server":
        return "GitHub is having trouble responding right now. Please try again shortly.";
      case "network":
        return "Could not reach GitHub. Check your connection and try again.";
      default:
        return "Something went wrong while talking to GitHub.";
    }
  }
}

function readRateLimit(headers: Headers): RateLimitInfo | null {
  const limit = Number(headers.get("x-ratelimit-limit") ?? NaN);
  const remaining = Number(headers.get("x-ratelimit-remaining") ?? NaN);
  const reset = Number(headers.get("x-ratelimit-reset") ?? NaN);
  if ([limit, remaining, reset].some((n) => Number.isNaN(n))) return null;
  return { limit, remaining, reset };
}

function kindFromStatus(status: number, message: string): GitHubErrorKind {
  const lower = message.toLowerCase();
  if (lower.includes("rate limit")) return "rate-limit";
  if (status === 401) return "auth";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 422 || status === 400) return "bad-request";
  if (status >= 500) return "server";
  return "bad-request";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(
  url: string,
  token: string,
  init: RequestInit = {},
): Promise<Response> {
  let lastError: GitHubApiError | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    let response: Response;
    try {
      response = await fetch(url, {
        ...init,
        signal: init.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": API_VERSION,
          Authorization: `Bearer ${token}`,
          "User-Agent": USER_AGENT,
          ...init.headers,
        },
        // Never cache credential-carrying responses inside Next's data cache.
        cache: "no-store",
      });
    } catch {
      lastError = new GitHubApiError("Network request to GitHub failed", {
        kind: "network",
        status: 0,
      });
      if (attempt === 2) throw lastError;
      await sleep(300 * (attempt + 1));
      continue;
    }

    if (response.ok) return response;

    const rateLimit = readRateLimit(response.headers);
    const body = await response.text().catch(() => "");
    const message = extractErrorMessage(body) ?? `GitHub responded ${response.status}`;
    const kind = kindFromStatus(response.status, message);

    // Transient upstream errors: retry with backoff.
    if (response.status >= 500 && attempt < 2) {
      lastError = new GitHubApiError(message, { kind, status: response.status, rateLimit });
      await sleep(400 * (attempt + 1));
      continue;
    }

    throw new GitHubApiError(message, { kind, status: response.status, rateLimit });
  }

  throw lastError ?? new GitHubApiError("Unknown GitHub error", { kind: "server", status: 0 });
}

function extractErrorMessage(body: string): string | null {
  if (!body) return null;
  try {
    const parsed = JSON.parse(body) as { message?: string; error?: string };
    return parsed.message ?? parsed.error ?? null;
  } catch {
    return null;
  }
}

/** GET a single REST resource. */
export async function githubRest<T>(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await request(`${GITHUB_API}${path}`, token, init);
  return (await response.json()) as T;
}

/**
 * GET a paginated REST collection using the `Link` header.
 * Stops after `maxPages` to bound worst-case latency and rate-limit usage.
 */
export async function githubRestPaginated<T>(
  path: string,
  token: string,
  { maxPages = 5, perPage = 100 }: { maxPages?: number; perPage?: number } = {},
): Promise<{ items: T[]; truncated: boolean }> {
  const items: T[] = [];
  let url: string | null = `${GITHUB_API}${path}${
    path.includes("?") ? "&" : "?"
  }per_page=${perPage}`;

  for (let page = 0; page < maxPages && url; page += 1) {
    const response: Response = await request(url, token);
    const chunk = (await response.json()) as T[];
    items.push(...chunk);

    const link = response.headers.get("link");
    const next = link?.match(/<([^>]+)>;\s*rel="next"/)?.[1] ?? null;
    url = next;
  }

  return { items, truncated: Boolean(url) };
}

type GraphQLResponse<T> = {
  data?: T;
  errors?: Array<{ message: string; type?: string }>;
};

/** POST a GraphQL query. */
export async function githubGraphql<T>(
  query: string,
  variables: Record<string, unknown>,
  token: string,
): Promise<T> {
  const response = await request(GITHUB_GRAPHQL, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  const payload = (await response.json()) as GraphQLResponse<T>;
  if (payload.errors?.length) {
    const first = payload.errors[0];
    throw new GitHubApiError(first.message, {
      kind: kindFromStatus(200, first.message),
      status: 200,
      rateLimit: readRateLimit(response.headers),
    });
  }
  if (!payload.data) {
    throw new GitHubApiError("GitHub returned an empty response", {
      kind: "server",
      status: 200,
    });
  }
  return payload.data;
}
