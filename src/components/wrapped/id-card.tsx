import { GithubMark } from "@/components/shared/github-icon";
import { LogoMark } from "@/components/shared/logo";
import { formatNumber } from "@/lib/format";
import { monoFromHex } from "@/lib/utils";
import type { SharePayload } from "@/lib/share";
import type { WrappedData } from "@/lib/analytics/types";

/* Export geometry: rendered at 540×675 CSS px, captured at 2× = 1080×1350 (4:5). */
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

/**
 * Route GitHub avatars through our same-origin proxy so `html-to-image` always
 * embeds the user's real avatar cleanly into downloaded PNGs without CORS issues.
 */
export function toExportableAvatarUrl(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("https://avatars.githubusercontent.com/")) {
    return `/api/avatar?url=${encodeURIComponent(url)}`;
  }
  return url;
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
    <div className="flex items-baseline justify-between border-t border-white/[0.09] py-[6.5px]">
      <span className="text-[8.5px] font-semibold uppercase tracking-[0.22em] text-white/45">
        {label}
      </span>
      <span className="text-[13.5px] font-semibold tabular-nums text-white">{value}</span>
    </div>
  );
}

function CornerTicks() {
  const base = "absolute size-2.5 border-white/35";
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
 * Premium braided/woven lanyard rope + brushed-chrome hardware assembly
 * (crimped collar, swivel D-ring, and lobster clasp) that attaches cleanly
 * through the ID card's punched top slot.
 */
function PremiumLanyardAssembly() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 540 132"
      width={540}
      height={132}
      className="pointer-events-none absolute left-0 top-0 z-20"
    >
      <defs>
        {/* Woven/braided rope strap gradient */}
        <linearGradient id="gw-rope-left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#141414" />
          <stop offset="35%" stopColor="#2c2c2c" />
          <stop offset="55%" stopColor="#3c3c3c" />
          <stop offset="80%" stopColor="#1f1f1f" />
          <stop offset="100%" stopColor="#0f0f0f" />
        </linearGradient>
        <linearGradient id="gw-rope-right" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0f0f0f" />
          <stop offset="22%" stopColor="#222222" />
          <stop offset="50%" stopColor="#383838" />
          <stop offset="76%" stopColor="#262626" />
          <stop offset="100%" stopColor="#121212" />
        </linearGradient>

        {/* Braided cord diagonal weave texture */}
        <pattern
          id="gw-braid-weave"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <rect width="8" height="4" fill="rgba(255,255,255,0.09)" />
          <rect y="4" width="8" height="4" fill="rgba(0,0,0,0.28)" />
        </pattern>

        {/* Brushed chrome metal gradients */}
        <linearGradient id="gw-chrome-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#525252" />
          <stop offset="18%" stopColor="#cfcfcf" />
          <stop offset="38%" stopColor="#ffffff" />
          <stop offset="56%" stopColor="#8c8c8c" />
          <stop offset="80%" stopColor="#e5e5e5" />
          <stop offset="100%" stopColor="#484848" />
        </linearGradient>
        <linearGradient id="gw-chrome-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f5f5f5" />
          <stop offset="45%" stopColor="#a3a3a3" />
          <stop offset="100%" stopColor="#424242" />
        </linearGradient>
        <linearGradient id="gw-chrome-dark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d4d4d4" />
          <stop offset="50%" stopColor="#6e6e6e" />
          <stop offset="100%" stopColor="#2b2b2b" />
        </linearGradient>

        <filter id="gw-clasp-shadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.85" />
        </filter>
      </defs>

      {/* Subtle shadow cast by lanyard onto studio wall */}
      <path
        d="M 188 0 L 252 72 L 288 72 L 352 0"
        fill="none"
        stroke="rgba(0,0,0,0.65)"
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(0, 6)"
      />

      {/* Left braided lanyard strap */}
      <g>
        <polygon points="184,0 218,0 272,69 246,69" fill="url(#gw-rope-left)" />
        <polygon points="184,0 218,0 272,69 246,69" fill="url(#gw-braid-weave)" />
        {/* Fine silver piping along strap edges */}
        <line x1="187" y1="0" x2="248" y2="69" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <line x1="215" y1="0" x2="269" y2="69" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        {/* Center stitched highlight thread */}
        <line
          x1="201"
          y1="0"
          x2="259"
          y2="69"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      </g>

      {/* Right braided lanyard strap */}
      <g>
        <polygon points="322,0 356,0 294,69 268,69" fill="url(#gw-rope-right)" />
        <polygon points="322,0 356,0 294,69 268,69" fill="url(#gw-braid-weave)" />
        <line x1="325" y1="0" x2="271" y2="69" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <line x1="353" y1="0" x2="292" y2="69" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <line
          x1="339"
          y1="0"
          x2="281"
          y2="69"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      </g>

      {/* Brushed-chrome hardware cluster */}
      <g filter="url(#gw-clasp-shadow)">
        {/* Crimped metallic lanyard collar / slider */}
        <rect
          x="244"
          y="58"
          width="52"
          height="19"
          rx="4.5"
          fill="url(#gw-chrome-h)"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="0.75"
        />
        {/* Recessed groove & micro rivets on collar */}
        <line x1="248" y1="67.5" x2="292" y2="67.5" stroke="rgba(0,0,0,0.35)" strokeWidth="1.2" />
        <circle cx="253" cy="67.5" r="1.8" fill="#1c1c1c" stroke="rgba(255,255,255,0.45)" strokeWidth="0.6" />
        <circle cx="287" cy="67.5" r="1.8" fill="#1c1c1c" stroke="rgba(255,255,255,0.45)" strokeWidth="0.6" />

        {/* Lower trapezoid swivel housing */}
        <path
          d="M 254 77 L 286 77 L 280 87 L 260 87 Z"
          fill="url(#gw-chrome-v)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.6"
        />

        {/* Swivel barrel joint */}
        <rect
          x="263.5"
          y="86"
          width="13"
          height="7"
          rx="2.5"
          fill="url(#gw-chrome-h)"
          stroke="rgba(0,0,0,0.4)"
          strokeWidth="0.6"
        />

        {/* Clasp hook body + front tongue passing into the badge slot (slot sits at y ≈ 114–126) */}
        <path
          d="M 270 92 C 258 92, 255 103, 258 113 C 260 120, 264 123, 270 123 C 276 123, 280 120, 282 113 C 284 106, 282 99, 277 95"
          fill="none"
          stroke="url(#gw-chrome-dark)"
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        {/* Inner bright chrome specular highlight on hook */}
        <path
          d="M 270 92 C 258 92, 255 103, 258 113 C 260 120, 264 123, 270 123 C 276 123, 280 120, 282 113"
          fill="none"
          stroke="rgba(255,255,255,0.62)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Spring-loaded lobster clasp thumb lever */}
        <path
          d="M 279 97 L 285 95 L 286 101 L 280 103 Z"
          fill="url(#gw-chrome-h)"
          stroke="rgba(0,0,0,0.45)"
          strokeWidth="0.6"
        />

        {/* Front latch bar overlapping card slot lip */}
        <rect
          x="266.5"
          y="108"
          width="7"
          height="16"
          rx="3.5"
          fill="url(#gw-chrome-h)"
          stroke="rgba(0,0,0,0.45)"
          strokeWidth="0.7"
        />
      </g>
    </svg>
  );
}

/**
 * The GitHub Wrapped Collectible Hanging ID Card — complete with a premium
 * braided lanyard rope, brushed-chrome metal clasp, punched badge slot, and
 * the user's GitHub avatar. Dimensionally fixed at 540×675 CSS px so it exports
 * cleanly to 1080×1350 (4:5) PNG for posting on X, Instagram, or LinkedIn.
 */
export function GitHubIdCard({ data }: { data: IdCardData }) {
  const serial = cardSerial(data.login, data.periodLabel);
  const avatarSrc = toExportableAvatarUrl(data.avatarUrl);

  return (
    <div
      className="relative overflow-hidden bg-[#050505] text-white select-none"
      style={{ width: ID_CARD.width, height: ID_CARD.height }}
    >
      {/* Studio backdrop lighting & subtle architectural grid */}
      <div aria-hidden="true" className="micro-grid absolute inset-0 opacity-20" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(85% 55% at 50% 0%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 45%, transparent 75%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 45% at 50% 100%, rgba(0,0,0,0.9), transparent 70%)",
        }}
      />

      {/* Premium woven lanyard rope + brushed chrome clasp */}
      <PremiumLanyardAssembly />

      {/* Hanging ID card body */}
      <div
        className="relative z-10 mx-auto mt-[100px] flex flex-col overflow-hidden rounded-[26px] border border-white/20 bg-[#0b0b0b]"
        style={{
          width: 454,
          height: 548,
          boxShadow:
            "0 1px 0 0 rgba(255,255,255,0.22) inset, 0 -1px 0 0 rgba(255,255,255,0.06) inset, 0 32px 68px -12px rgba(0,0,0,0.95), 0 0 0 1px rgba(0,0,0,0.8)",
        }}
      >
        {/* Security-print & foil finishes */}
        <div aria-hidden="true" className="guilloche absolute inset-0 opacity-75" />
        <div aria-hidden="true" className="micro-grid absolute inset-0 opacity-30" />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 70% at 50% -10%, rgba(255,255,255,0.16), transparent 58%)",
          }}
        />
        <div aria-hidden="true" className="foil-sheen absolute inset-0" />

        {/* Punched pill-shaped lanyard slot with recessed chrome rim */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[13px] z-10 h-[14px] w-[64px] -translate-x-1/2 rounded-full border border-white/25 bg-[#040404]"
          style={{
            boxShadow:
              "0 2px 4px rgba(0,0,0,0.95) inset, 0 1px 0 rgba(255,255,255,0.18)",
          }}
        />

        <div className="relative flex flex-1 flex-col px-[26px] pb-[20px] pt-[16px]">
          {/* Header flanking the badge slot */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <LogoMark size={18} className="rounded-[5px]" />
              <span className="text-[8px] font-bold uppercase tracking-[0.28em] text-white/75">
                GitHub Wrapped
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/50">
                {data.periodLabel} Pass
              </span>
              <GithubMark className="size-3 text-white/55" />
            </div>
          </div>

          {/* Identity & User Avatar */}
          <div className="mt-[18px] flex flex-col items-center">
            <div className="relative">
              <CornerTicks />
              <div className="overflow-hidden rounded-[18px] border border-white/20 bg-white/[0.04] p-[3px] shadow-[0_10px_28px_rgba(0,0,0,0.75)]">
                {avatarSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={avatarSrc}
                    alt={`${data.login}'s avatar`}
                    width={88}
                    height={88}
                    crossOrigin="anonymous"
                    decoding="sync"
                    className="size-[88px] rounded-[14px] object-cover"
                  />
                ) : (
                  <div className="flex size-[88px] items-center justify-center rounded-[14px] bg-white/10">
                    <GithubMark className="size-8 text-white/40" />
                  </div>
                )}
              </div>
            </div>

            <h2 className="mt-[11px] max-w-[380px] truncate text-center text-[22px] font-extrabold leading-none tracking-tight">
              {data.name ?? data.login}
            </h2>
            <p className="mt-[4px] text-[12px] font-medium text-white/55">@{data.login}</p>

            <div className="mt-[6px] flex items-center gap-2 text-[7.5px] font-semibold uppercase tracking-[0.26em] text-white/40">
              {data.memberSince ? (
                <>
                  <span>Member since {data.memberSince}</span>
                  <span aria-hidden="true">·</span>
                </>
              ) : null}
              <span>No. {serial}</span>
            </div>
          </div>

          {/* Hero Stat */}
          <div className="mt-[14px] flex flex-col items-center">
            <span className="text-[7.5px] font-semibold uppercase tracking-[0.32em] text-white/45">
              Total Contributions
            </span>
            <p className="text-gradient mt-[3px] text-[40px] font-extrabold leading-none tabular-nums tracking-tight">
              {formatNumber(data.totalContributions)}
            </p>
            <span className="mt-[4px] text-[7.5px] font-semibold uppercase tracking-[0.22em] text-white/35">
              {formatNumber(data.activeDays)} active days · {data.periodRange}
            </span>
          </div>

          {/* 5-Row Stat Ledger */}
          <div className="mt-[12px]">
            <LedgerRow label="Commits" value={formatNumber(data.commits)} />
            <LedgerRow label="Pull Requests" value={formatNumber(data.pullRequests)} />
            <LedgerRow label="Code Reviews" value={formatNumber(data.reviews)} />
            <LedgerRow label="Longest Streak" value={`${formatNumber(data.longestStreak)} days`} />
            <div className="flex items-baseline justify-between border-t border-white/[0.09] py-[6.5px]">
              <span className="text-[8.5px] font-semibold uppercase tracking-[0.22em] text-white/45">
                Top Language
              </span>
              <span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-white">
                {data.topLanguageShade ? (
                  <span
                    className="size-[6.5px] rounded-full"
                    style={{ backgroundColor: data.topLanguageShade }}
                  />
                ) : null}
                {data.topLanguage ?? "—"}
              </span>
            </div>
          </div>

          {/* Personality & Footer */}
          <div className="mt-auto pt-[8px]">
            <div className="flex items-center justify-between rounded-[12px] border border-white/[0.12] bg-white/[0.05] px-[12px] py-[8px]">
              <div className="min-w-0">
                <p className="text-[7.5px] font-semibold uppercase tracking-[0.28em] text-white/45">
                  Developer Personality
                </p>
                <p className="mt-[2px] truncate text-[10.5px] font-bold uppercase tracking-[0.12em] text-white">
                  {data.personality}
                </p>
              </div>
              <span className="ml-3 shrink-0 text-[15px] text-white/60" aria-hidden="true">
                ✦
              </span>
            </div>

            <div className="mt-[10px] flex items-center justify-between">
              <span className="text-[8.5px] font-extrabold lowercase tracking-tight text-white/70">
                github wrapped
              </span>
              <span className="text-[6.5px] font-semibold uppercase tracking-[0.22em] text-white/35">
                Built from real GitHub data
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
