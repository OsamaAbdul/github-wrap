import { describe, expect, it } from "vitest";

import { derivePersonality, type PersonalityInput } from "@/lib/analytics/personality";

const base: PersonalityInput = {
  activeDays: 200,
  totalDays: 365,
  longestStreak: 40,
  totalContributions: 2000,
  commits: 800,
  pullRequests: 60,
  reviews: 40,
  issues: 20,
  topLanguage: "TypeScript",
  weekendShare: 0.15,
  mostActiveWeekday: "Tuesday",
  topRepoShare: 0.4,
  ownedRepoTotal: 12,
};

describe("derivePersonality", () => {
  it("produces a verdict grounded in the input numbers", () => {
    const verdict = derivePersonality(base);
    expect(verdict.title).toContain("The ");
    expect(verdict.description).toContain("200 of 365 days");
    expect(verdict.description).toContain("40-day streak");
    expect(verdict.evidence.join(" ")).toContain("800 commits");
    expect(verdict.traits.map((trait) => trait.label)).toEqual([
      "Consistency",
      "Collaboration",
      "Top language",
      "Weekend share",
    ]);
  });

  it("classifies a daily, collaborative contributor", () => {
    const verdict = derivePersonality({
      ...base,
      activeDays: 300,
      pullRequests: 200,
      reviews: 150,
    });
    expect(verdict.title).toBe("The Relentless Collaborator");
    expect(verdict.traits[0].value).toBe("Daily presence");
    expect(verdict.traits[1].value).toBe("Team player");
  });

  it("classifies an occasional solo contributor without inventing traits", () => {
    const verdict = derivePersonality({
      ...base,
      activeDays: 12,
      longestStreak: 2,
      pullRequests: 0,
      reviews: 0,
      topLanguage: null,
      weekendShare: 0.62,
    });
    expect(verdict.traits[0].value).toBe("Focused drops");
    expect(verdict.traits[1].value).toBe("Solo architect");
    expect(verdict.traits[2].value).toBe("Not enough data");
    expect(verdict.evidence.join(" ")).toContain("62%");
  });
});
