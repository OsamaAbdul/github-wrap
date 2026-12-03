/**
 * Stateless share links.
 *
 * With no database in the stack, share links carry a compact, versioned
 * summary of the wrapped results in the URL itself (base64url-encoded JSON).
 * Only public, non-sensitive highlights are encoded — never tokens or e-mail.
 */

export interface SharePayload {
  v: 1;
  /** GitHub login */
  u: string;
  /** Display name */
  n: string | null;
  /** Period label, e.g. "2026" */
  p: string;
  /** Human date range */
  r: string;
  /** Total contributions */
  x: number;
  /** Commits */
  c: number;
  /** Pull requests created */
  pr: number | null;
  /** Issues opened */
  i: number | null;
  /** Code reviews */
  rv: number;
  /** Longest streak */
  s: number;
  /** Active days */
  a: number;
  /** Top language */
  l: string | null;
  /** Personality title */
  t: string;
  /** Personality tagline */
  g: string;
  /** Avatar URL (only GitHub's avatar host is accepted) */
  av: string | null;
  /** Account creation year, e.g. "2015" */
  ms: string | null;
}

const MAX_PAYLOAD_LENGTH = 1800;
const AVATAR_HOST = "https://avatars.githubusercontent.com/";

function sanitizeAvatar(value: unknown): string | null {
  return typeof value === "string" && value.startsWith(AVATAR_HOST) ? value : null;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Encode a payload for use in `/share/[data]` URLs. */
export function encodeSharePayload(payload: SharePayload): string {
  const encoded = toBase64Url(JSON.stringify(payload));
  if (encoded.length > MAX_PAYLOAD_LENGTH) {
    throw new Error("Share payload too large for a URL");
  }
  return encoded;
}

/** Decode a `/share/[data]` segment. Returns `null` for anything invalid. */
export function decodeSharePayload(segment: string): SharePayload | null {
  try {
    const parsed = JSON.parse(fromBase64Url(segment)) as Partial<SharePayload>;
    if (parsed.v !== 1 || typeof parsed.u !== "string" || typeof parsed.x !== "number") {
      return null;
    }
    return {
      v: 1,
      u: parsed.u,
      n: parsed.n ?? null,
      p: typeof parsed.p === "string" ? parsed.p : "my period",
      r: typeof parsed.r === "string" ? parsed.r : "",
      x: parsed.x,
      c: typeof parsed.c === "number" ? parsed.c : 0,
      pr: typeof parsed.pr === "number" ? parsed.pr : null,
      i: typeof parsed.i === "number" ? parsed.i : null,
      rv: typeof parsed.rv === "number" ? parsed.rv : 0,
      s: typeof parsed.s === "number" ? parsed.s : 0,
      a: typeof parsed.a === "number" ? parsed.a : 0,
      l: typeof parsed.l === "string" ? parsed.l : null,
      t: typeof parsed.t === "string" ? parsed.t : "GitHub Wrapped",
      g: typeof parsed.g === "string" ? parsed.g : "",
      av: sanitizeAvatar(parsed.av),
      ms: typeof parsed.ms === "string" ? parsed.ms : null,
    };
  } catch {
    return null;
  }
}

/** Plain-text summary used for social share intents. */
export function shareText(payload: SharePayload): string {
  const lines = [
    `My GitHub Wrapped ${payload.p} — ${payload.t}`,
    `${payload.x} contributions · ${payload.c} commits · ${payload.pr ?? "—"} PRs · ${payload.s}-day streak`,
  ];
  if (payload.l) lines.push(`Top language: ${payload.l}`);
  return lines.join("\n");
}

/** Project the aggregated results down to the compact share payload. */
export function toSharePayload(data: {
  profile: { login: string; name: string | null; avatarUrl: string; createdAt: string };
  period: { label: string; range: string };
  activity: { totalContributions: number; commits: number; reviews: number; activeDays: number };
  collaboration: { prsCreated: number | null; issuesOpened: number | null };
  streaks: { longest: number };
  languages: { languages: Array<{ name: string }> };
  personality: { title: string; tagline: string };
}): SharePayload {
  return {
    v: 1,
    u: data.profile.login,
    n: data.profile.name,
    p: data.period.label,
    r: data.period.range,
    x: data.activity.totalContributions,
    c: data.activity.commits,
    pr: data.collaboration.prsCreated,
    i: data.collaboration.issuesOpened,
    rv: data.activity.reviews,
    s: data.streaks.longest,
    a: data.activity.activeDays,
    l: data.languages.languages[0]?.name ?? null,
    t: data.personality.title,
    g: data.personality.tagline,
    av: data.profile.avatarUrl || null,
    ms: data.profile.createdAt ? data.profile.createdAt.slice(0, 4) : null,
  };
}
