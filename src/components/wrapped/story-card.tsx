import { GithubMark } from "@/components/shared/github-icon";
import { LogoMark } from "@/components/shared/logo";
import { formatNumber } from "@/lib/format";
import { cardSerial, toExportableAvatarUrl, type IdCardData } from "./id-card";

/* Export geometry: rendered at 360×640 CSS px, captured at 3× = 1080×1920. */
export const STORY_CARD = { width: 360, height: 640, scale: 3 } as const;

/**
 * The GitHub Wrapped Story Card — a 9:16 vertical card for stories and
 * short-form posts. Same design language as the ID card, trimmed for a
 * two-second glance.
 */
export function StoryCard({ data }: { data: IdCardData }) {
  const serial = cardSerial(data.login, data.periodLabel);
  const avatarSrc = toExportableAvatarUrl(data.avatarUrl);

  const rows = [
    { label: "Commits", value: formatNumber(data.commits) },
    { label: "Pull Requests", value: formatNumber(data.pullRequests) },
    { label: "Longest Streak", value: `${formatNumber(data.longestStreak)} days` },
    { label: "Top Language", value: data.topLanguage ?? "—" },
  ];

  return (
    <div
      className="relative flex flex-col overflow-hidden rounded-[24px] border border-white/15 bg-[#0a0a0a] text-white"
      style={{ width: STORY_CARD.width, height: STORY_CARD.height }}
    >
      <div aria-hidden="true" className="guilloche absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 60% at 50% 0%, rgba(255,255,255,0.15), transparent 60%)",
        }}
      />
      <div aria-hidden="true" className="foil-sheen absolute inset-0" />

      <div className="relative flex flex-1 flex-col px-[26px] pb-[24px] pt-[26px]">
        <div className="flex items-center justify-center gap-2">
          <LogoMark size={18} className="rounded-[6px]" />
          <span className="text-[8px] font-bold uppercase tracking-[0.32em] text-white/70">
            GitHub Wrapped
          </span>
        </div>

        <div className="mt-[30px] flex flex-col items-center">
          <div className="overflow-hidden rounded-full border border-white/20 p-[3px]">
            {avatarSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatarSrc}
                alt={`${data.login}'s avatar`}
                width={84}
                height={84}
                crossOrigin="anonymous"
                decoding="sync"
                className="size-[84px] rounded-full object-cover"
              />
            ) : (
              <div className="flex size-[84px] items-center justify-center rounded-full bg-white/10">
                <GithubMark className="size-7 text-white/40" />
              </div>
            )}
          </div>
          <h2 className="mt-[14px] max-w-[280px] truncate text-center text-[22px] font-extrabold leading-none tracking-tight">
            {data.name ?? data.login}
          </h2>
          <p className="mt-[5px] text-[12px] font-medium text-white/50">@{data.login}</p>
        </div>

        <div className="mt-[26px] flex flex-col items-center">
          <span className="text-[8px] font-semibold uppercase tracking-[0.32em] text-white/45">
            Total Contributions
          </span>
          <p className="text-gradient mt-[4px] text-[52px] font-extrabold leading-none tabular-nums tracking-tight">
            {formatNumber(data.totalContributions)}
          </p>
          <span className="mt-[6px] text-[8px] font-semibold uppercase tracking-[0.22em] text-white/35">
            {data.periodLabel} · {formatNumber(data.activeDays)} active days
          </span>
        </div>

        <div className="mt-[22px]">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between border-t border-white/[0.09] py-[10px]"
            >
              <span className="text-[8px] font-semibold uppercase tracking-[0.22em] text-white/45">
                {row.label}
              </span>
              <span className="text-[14px] font-semibold tabular-nums text-white">{row.value}</span>
            </div>
          ))}
        </div>

        <div className="mt-auto">
          <div className="rounded-[14px] border border-white/[0.12] bg-white/[0.05] px-[14px] py-[12px] text-center">
            <p className="text-[8px] font-semibold uppercase tracking-[0.28em] text-white/45">
              Developer Personality
            </p>
            <p className="mt-[4px] truncate text-[11px] font-bold uppercase tracking-[0.12em] text-white">
              {data.personality}
            </p>
          </div>

          <div className="mt-[12px] flex items-center justify-between">
            <span className="text-[9px] font-extrabold lowercase tracking-tight text-white/70">
              github wrapped
            </span>
            <span className="text-[7px] font-semibold uppercase tracking-[0.22em] text-white/35">
              No. {serial}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
