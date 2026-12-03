import { describe, expect, it } from "vitest";

import {
  decodeSharePayload,
  encodeSharePayload,
  shareText,
  toSharePayload,
  type SharePayload,
} from "@/lib/share";

const payload: SharePayload = {
  v: 1,
  u: "octocat",
  n: "The Octocat",
  p: "2025",
  r: "Jan 1, 2025 - Dec 31, 2025",
  x: 2048,
  c: 1200,
  pr: 87,
  i: 24,
  rv: 56,
  s: 31,
  a: 214,
  l: "TypeScript",
  t: "The Relentless Collaborator",
  g: "Daily presence / Team player",
  av: "https://avatars.githubusercontent.com/u/583231?v=4",
  ms: "2015",
};

describe("share payload", () => {
  it("round-trips through a URL-safe segment", () => {
    const encoded = encodeSharePayload(payload);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeSharePayload(encoded)).toEqual(payload);
  });

  it("supports unicode names", () => {
    const encoded = encodeSharePayload({ ...payload, n: "Zoë 🚀" });
    expect(decodeSharePayload(encoded)?.n).toBe("Zoë 🚀");
  });

  it("rejects garbage instead of throwing", () => {
    expect(decodeSharePayload("not-base64-json")).toBeNull();
    expect(decodeSharePayload("")).toBeNull();
    expect(decodeSharePayload("eyJ2IjoyfQ")).toBeNull(); // {"v":2}
  });

  it("only accepts GitHub-hosted avatar URLs", () => {
    const evil = encodeSharePayload({
      ...payload,
      av: "https://evil.example.com/track.png",
    });
    expect(decodeSharePayload(evil)?.av).toBeNull();

    const legacy = encodeSharePayload({ ...payload, av: null });
    expect(decodeSharePayload(legacy)?.av).toBeNull();
    expect(decodeSharePayload(legacy)?.ms).toBe("2015");
  });

  it("builds a social summary from real numbers only", () => {
    const text = shareText(payload);
    expect(text).toContain("2048 contributions");
    expect(text).toContain("1200 commits");
    expect(text).toContain("31-day streak");
    expect(text).toContain("Top language: TypeScript");
  });

  it("projects full results down to the payload", () => {
    const projected = toSharePayload({
      profile: {
        login: "octocat",
        name: "The Octocat",
        avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
        createdAt: "2015-05-01T00:00:00.000Z",
      },
      period: { label: "2025", range: "Jan 1 - Dec 31, 2025" },
      activity: { totalContributions: 2048, commits: 1200, reviews: 56, activeDays: 214 },
      collaboration: { prsCreated: 87, issuesOpened: 24 },
      streaks: { longest: 31 },
      languages: { languages: [{ name: "TypeScript" }] },
      personality: { title: "The Relentless Collaborator", tagline: "Daily presence" },
    });

    expect(projected.av).toBe("https://avatars.githubusercontent.com/u/583231?v=4");
    expect(projected.ms).toBe("2015");
    expect(projected.u).toBe("octocat");
    expect(projected.x).toBe(2048);
    expect(projected.s).toBe(31);
    expect(projected.l).toBe("TypeScript");
  });
});
