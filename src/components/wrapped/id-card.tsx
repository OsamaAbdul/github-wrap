import Image from "next/image";

import { GithubMark } from "@/components/shared/github-icon";
import { LogoMark } from "@/components/shared/logo";
import { formatNumber } from "@/lib/format";
import { monoFromHex } from "@/lib/utils";
import type { SharePayload } from "@/lib/share";
import type { WrappedData } from "@/lib/analytics/types";

/* Export geometry: rendered at 540×675 CSS px, captured at 2× = 1080×1350. */
export const ID_CARD = { width: 540, height: 675, scale: 2 } as const;

export interface IdCardData {
  login: string;
  name: string | null;
  avatarUrl: string | null;
  periodLabel: string;
  periodRange: string;
  memberSince: string | null;
  totalContributions: number;
  commits: number | null;
  pullRequests: number | null;
  reviews: number | null;
  longestStreak: number;
  activeDays: number;
  topLanguage: string | null;
  topLanguageShade: string | null;
  personality: string;
  tagline: string;
}

/** Deterministic, purely ornamental collectible serial (no data meaning). */
export function cardSerial(login: string, periodLabel: string): string {
  const input = `${login}:${periodLabel}`;
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) | 0;
  }
  const hex = Math.abs(hash).toString(16).toUpperCase().padStart(8, "0").slice(0, 4);
  const stamp = periodLabel.replace(/[^0-9A-Za-z]/g, "").slice(0, 4).toUpperCase() || "WRP";
  return `${hex}-${stamp}`;
}

export function toIdCardData(data: WrappedData): IdCardData {
  const topLanguage = data.languages.languages[0];
  return {
    login: data.profile.login,
    name: data.profile.name,
    avatarUrl: data.profile.avatarUrl || null,
    periodLabel: data.period.label,
    periodRange: data.period.range,
    memberSince: data.profile.createdAt ? data.profile.createdAt.slice(0, 4) : null,
    totalContributions: data.activity.totalContributions,
    commits: data.activity.commits,
    pullRequests: data.collaboration.prsCreated,
    reviews: data.activity.reviews,
    longestStreak: data.streaks.longest,
    activeDays: data.activity.activeDays,
    topLanguage: topLanguage?.name ?? null,
    topLanguageShade: topLanguage ? monoFromHex(topLanguage.color) : null,
    personality: data.personality.title,
    tagline: data.personality.tagline,
  };
}

export function idCardDataFromPayload(payload: SharePayload): IdCardData {
  return {
    login: payload.u,
    name: payload.n,
    avatarUrl: payload.av,
    periodLabel: payload.p,
    periodRange: payload.r,
    memberSince: payload.ms,
    totalContributions: payload.x,
    commits: payload.c,
    pullRequests: payload.pr,
    reviews: payload.rv,
    longestStreak: payload.s,
    activeDays: payload.a,
    topLanguage: payload.l,
    topLanguageShade: payload.l ? "hsl(0 0% 72%)" : null,
    personality: payload.t,
    tagline: payload.g,
  };
}

function LedgerRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between border-t border-white/[0.09] py-[9px]">
      <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/45">
        {label}
      </span>
      <span className="text-[15px] font-semibold tabular-nums text-white">{value}</span>
    </div>
  );
}

function CornerTicks() {
  const base = "absolute size-3 border-white/25";
  return (
    <>
      <span className={`${base} -left-px -top-px border-l border-t`} />
      <span className={`${base} -right-px -top-px border-r border-t`} />
      <span className={`${base} -bottom-px -left-px border-b border-l`} />
      <span className={`${base} -bottom-px -right-px border-b border-r`} />
    </>
  );
}

/**
 * The GitHub Wrapped ID Card — a minimal, collectible identity card designed
 * for social media. Purely presentational and dimensionally fixed so it can be
 * exported to PNG at 1080×1350 (4:5) with perfect fidelity.
 */
export function GitHubIdCard({ data }: { data: IdCardData }) {
  const serial = cardSerial(data.login, data.periodLabel);

  return (
    <div
      className="relative flex flex-col overflow-hidden rounded-[26px] border border-white/15 bg-[#0a0a0a] text-white"
      style={{ width: ID_CARD.width, height: ID_CARD.height }}
    >
      {/* security-print layers */}
      <div aria-hidden="true" className="guilloche absolute inset-0 opacity-70" />
      <div aria-hidden="true" className="micro-grid absolute inset-0 opacity-30" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 75% at 50% -10%, rgba(255,255,255,0.14), transparent 58%)",
        }}
      />
      <div aria-hidden="true" className="foil-sheen absolute inset-0" />

      <div className="relative flex flex-1 flex-col px-[30px] pb-[26px] pt-[24px]">
        {/* header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogoMark size={20} className="rounded-[6px]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.32em] text-white/70">
              GitHub Wrapped
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/50">
              {data.periodLabel} Edition
            </span>
            <GithubMark className="size-3 text-white/50" />
          </div>
        </div>

        {/* identity */}
        <div className="mt-[26px] flex flex-col items-center">
          <div className="relative">
            <CornerTicks />
            <div className="overflow-hidden rounded-[20px] border border-white/15 p-[3px]">
              {data.avatarUrl ? (
                <Image
                  src={data.avatarUrl}
                  alt=""
                  width={104}
                  height={104}
                  crossOrigin="anonymous"
                  className="size-[104px] rounded-[16px] object-cover grayscale"
                />
              ) : (
                <div className="flex size-[104px] items-center justify-center rounded-[16px] bg-white/10">
                  <GithubMark className="size-8 text-white/40" />
                </div>
              )}
            </div>
          </div>

          <h2 className="mt-[14px] max-w-[420px] truncate text-center text-[26px] font-extrabold leading-none tracking-tight">
            {data.name ?? data.login}
          </h2>
          <p className="mt-[6px] text-[13px] font-medium text-white/50">@{data.login}</p>

          <div className="mt-[8px] flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.26em] text-white/40">
            {data.memberSince ? (
              <>
                <span>Member since {data.memberSince}</span>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <span>No. {serial}</span>
          </div>
        </div>

        {/* hero stat */}
        <div className="mt-[20px] flex flex-col items-center">
          <span className="text-[8px] font-semibold uppercase tracking-[0.32em] text-white/45">
            Total Contributions
          </span>
          <p className="text-gradient mt-[4px] text-[46px] font-extrabold leading-none tabular-nums tracking-tight">
            {formatNumber(data.totalContributions)}
          </p>
          <span className="mt-[5px] text-[8px] font-semibold uppercase tracking-[0.22em] text-white/35">
            {formatNumber(data.activeDays)} active days · {data.periodRange}
          </span>
        </div>

        {/* ledger */}
        <div className="mt-[16px]">
          <LedgerRow label="Commits" value={formatNumber(data.commits)} />
          <LedgerRow label="Pull Requests" value={formatNumber(data.pullRequests)} />
          <LedgerRow label="Code Reviews" value={formatNumber(data.reviews)} />
          <LedgerRow label="Longest Streak" value={`${formatNumber(data.longestStreak)} days`} />
          <div className="flex items-baseline justify-between border-t border-white/[0.09] py-[9px]">
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/45">
              Top Language
            </span>
            <span className="flex items-center gap-1.5 text-[15px] font-semibold text-white">
              {data.topLanguageShade ? (
                <span
                  className="size-[7px] rounded-full"
                  style={{ backgroundColor: data.topLanguageShade }}
                />
              ) : null}
              {data.topLanguage ?? "—"}
            </span>
          </div>
        </div>

        {/* personality */}
        <div className="mt-auto">
          <div className="flex items-center justify-between rounded-[14px] border border-white/[0.12] bg-white/[0.05] px-[14px] py-[10px]">
            <div className="min-w-0">
              <p className="text-[8px] font-semibold uppercase tracking-[0.28em] text-white/45">
                Developer Personality
              </p>
              <p className="mt-[3px] truncate text-[11px] font-bold uppercase tracking-[0.12em] text-white">
                {data.personality}
              </p>
            </div>
            <span className="ml-3 shrink-0 text-[16px] text-white/60" aria-hidden="true">
              ✦
            </span>
          </div>

          {/* footer */}
          <div className="mt-[12px] flex items-center justify-between">
            <span className="text-[9px] font-extrabold lowercase tracking-tight text-white/70">
              github wrapped
            </span>
            <span className="text-[7px] font-semibold uppercase tracking-[0.22em] text-white/35">
              Built from real GitHub data
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
