import { format, formatDistanceToNow } from "date-fns";

export function formatDate(value: string | Date, pattern = "MMM d, yyyy"): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
}

export function formatDateShort(value: string | Date): string {
  return formatDate(value, "MMM d");
}

export function formatMonthYear(value: string | Date): string {
  return formatDate(value, "MMMM yyyy");
}

export function formatAccountAge(createdAt: string): string {
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return "—";
  return formatDistanceToNow(created, { addSuffix: true });
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return value.toLocaleString("en-US");
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}
