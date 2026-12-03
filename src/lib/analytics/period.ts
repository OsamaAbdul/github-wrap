/**
 * Time period model for the Wrapped experience.
 *
 * GitHub's `contributionsCollection` accepts windows of up to one year, so
 * every supported period fits into a single request:
 *  - `year-<Y>`      → calendar year (Jan 1 → Dec 31, capped at "now")
 *  - `last-365-days` → rolling 365-day window ending today
 */

export type PeriodKind = "calendar-year" | "rolling-365";

export interface PeriodOption {
  id: string;
  /** Short label used in selectors, e.g. "2026". */
  label: string;
  /** Human range, e.g. "Jan 1 – Dec 31, 2026". */
  range: string;
  kind: PeriodKind;
}

export interface ResolvedPeriod extends PeriodOption {
  from: Date;
  to: Date;
  /** ISO-8601 timestamps for GraphQL. */
  fromISO: string;
  toISO: string;
  /** YYYY-MM-DD bounds for GitHub search qualifiers. */
  searchFrom: string;
  searchTo: string;
  totalDays: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_LABELS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const WEEKDAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const WEEKDAY_LABELS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function ymd(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function formatRange(from: Date, to: Date): string {
  const fmt = (d: Date) =>
    `${MONTH_LABELS_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  return `${fmt(from)} – ${fmt(to)}`;
}

/**
 * Default period: the current calendar year, except in the first ~6 weeks of a
 * year where the previous (complete) year is a much better story.
 */
export function defaultPeriodId(now: Date = new Date()): string {
  const year = now.getUTCFullYear();
  const dayOfYear = Math.floor((now.getTime() - Date.UTC(year, 0, 1)) / DAY_MS);
  return dayOfYear < 45 ? `year-${year - 1}` : `year-${year}`;
}

/** Available period choices for a given moment. */
export function getPeriodOptions(now: Date = new Date()): PeriodOption[] {
  const year = now.getUTCFullYear();
  const options: PeriodOption[] = [
    {
      id: `year-${year}`,
      label: String(year),
      range: formatRange(new Date(Date.UTC(year, 0, 1)), now),
      kind: "calendar-year",
    },
    {
      id: `year-${year - 1}`,
      label: String(year - 1),
      range: formatRange(
        new Date(Date.UTC(year - 1, 0, 1)),
        new Date(Date.UTC(year - 1, 11, 31)),
      ),
      kind: "calendar-year",
    },
    {
      id: `year-${year - 2}`,
      label: String(year - 2),
      range: formatRange(
        new Date(Date.UTC(year - 2, 0, 1)),
        new Date(Date.UTC(year - 2, 11, 31)),
      ),
      kind: "calendar-year",
    },
    {
      id: "last-365-days",
      label: "Last 365 days",
      range: "",
      kind: "rolling-365",
    },
  ];

  const rolling = resolvePeriod("last-365-days", now);
  const rollingOption = options.find((o) => o.id === "last-365-days");
  if (rollingOption) rollingOption.range = rolling.range;

  return options;
}

/** Resolve a period id into concrete date bounds (clamped to "now"). */
export function resolvePeriod(id: string, now: Date = new Date()): ResolvedPeriod {
  const nowUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()),
  );

  let from: Date;
  let to: Date;
  let kind: PeriodKind;
  let label: string;

  const yearMatch = /^year-(\d{4})$/.exec(id);
  if (yearMatch) {
    const year = Number(yearMatch[1]);
    kind = "calendar-year";
    label = String(year);
    from = new Date(Date.UTC(year, 0, 1));
    to = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
    if (to.getTime() > nowUtc.getTime()) to = nowUtc;
    if (from.getTime() > nowUtc.getTime()) {
      // A future year falls back to the rolling window.
      return resolvePeriod("last-365-days", now);
    }
  } else {
    kind = "rolling-365";
    label = "Last 365 days";
    to = nowUtc;
    from = new Date(nowUtc.getTime() - 364 * DAY_MS);
  }

  const totalDays = Math.max(1, Math.floor((to.getTime() - from.getTime()) / DAY_MS) + 1);

  return {
    id: /^year-\d{4}$/.test(id) ? id : "last-365-days",
    label,
    range: formatRange(from, to),
    kind,
    from,
    to,
    fromISO: from.toISOString(),
    toISO: to.toISOString(),
    searchFrom: ymd(from),
    searchTo: ymd(to),
    totalDays,
  };
}
