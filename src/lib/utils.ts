import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 1234 → "1.2k", 1234567 → "1.2M" */
export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs < 1000) return String(value);
  const units: Array<[number, string]> = [
    [1_000_000_000, "B"],
    [1_000_000, "M"],
    [1_000, "k"],
  ];
  for (const [factor, suffix] of units) {
    if (abs >= factor) {
      const scaled = value / factor;
      const rounded = scaled >= 100 ? Math.round(scaled) : Number(scaled.toFixed(1));
      return `${rounded}${suffix}`;
    }
  }
  return String(value);
}

/** 0.1234 → "12.3%" */
export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

/** Milliseconds → "1.2s" */
export function formatDuration(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

/**
 * Strictly monochrome palette helper.
 * Renders any data-driven color (e.g. GitHub language colors) as the grey
 * with the same relative luminance, keeping the UI pure black & white.
 */
export function monoFromHex(hex: string | null | undefined): string {
  if (!hex) return "hsl(0 0% 55%)";
  const cleaned = hex.replace("#", "");
  const full = cleaned.length === 3 ? cleaned.split("").map((c) => c + c).join("") : cleaned;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const lightness = Math.round(28 + luminance * 66);
  return `hsl(0 0% ${lightness}%)`;
}

/** Rank-based monochrome shades for lists (light → dark). */
export function monoShade(index: number, total = 6): string {
  const lightness = Math.round(92 - (index / Math.max(1, total - 1)) * 58);
  return `hsl(0 0% ${lightness}%)`;
}
