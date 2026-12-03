import { describe, expect, it } from "vitest";

import {
  defaultPeriodId,
  getPeriodOptions,
  resolvePeriod,
} from "@/lib/analytics/period";

const NOW = new Date("2026-03-15T12:00:00Z");

describe("resolvePeriod", () => {
  it("resolves a full calendar year", () => {
    const period = resolvePeriod("year-2025", NOW);
    expect(period.kind).toBe("calendar-year");
    expect(period.fromISO).toBe("2025-01-01T00:00:00.000Z");
    expect(period.toISO).toBe("2025-12-31T23:59:59.000Z");
    expect(period.totalDays).toBe(365);
    expect(period.searchFrom).toBe("2025-01-01");
    expect(period.searchTo).toBe("2025-12-31");
  });

  it("clamps the current year to now", () => {
    const period = resolvePeriod("year-2026", NOW);
    expect(period.toISO).toBe(NOW.toISOString());
    expect(period.totalDays).toBeLessThan(365);
  });

  it("resolves a 365-day rolling window ending today", () => {
    const period = resolvePeriod("last-365-days", NOW);
    expect(period.kind).toBe("rolling-365");
    expect(period.toISO).toBe(NOW.toISOString());
    expect(period.totalDays).toBe(365);
    expect(period.searchFrom).toBe("2025-03-16");
  });

  it("falls back to the rolling window for future years", () => {
    const period = resolvePeriod("year-2031", NOW);
    expect(period.id).toBe("last-365-days");
  });

  it("handles leap years (366 days)", () => {
    const period = resolvePeriod("year-2024", NOW);
    expect(period.totalDays).toBe(366);
  });
});

describe("defaultPeriodId", () => {
  it("prefers the current year once it is under way", () => {
    expect(defaultPeriodId(NOW)).toBe("year-2026");
  });

  it("prefers the previous complete year in early January", () => {
    expect(defaultPeriodId(new Date("2026-01-05T12:00:00Z"))).toBe("year-2025");
  });
});

describe("getPeriodOptions", () => {
  it("offers rolling + three calendar years", () => {
    const options = getPeriodOptions(NOW);
    expect(options.map((option) => option.id)).toEqual([
      "year-2026",
      "year-2025",
      "year-2024",
      "last-365-days",
    ]);
  });

  it("fills in the rolling range label", () => {
    const options = getPeriodOptions(NOW);
    const rolling = options.find((option) => option.id === "last-365-days");
    expect(rolling?.range).toContain("2025");
    expect(rolling?.range).toContain("2026");
  });
});
