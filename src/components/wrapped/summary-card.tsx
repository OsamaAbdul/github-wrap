import { GithubMark } from "@/components/shared/github-icon";
import { LogoMark } from "@/components/shared/logo";
import { formatNumber } from "@/lib/format";
import { monoFromHex } from "@/lib/utils";
import type { WrappedData } from "@/lib/analytics/types";
import { toExportableAvatarUrl } from "./id-card";

/**
 * The shareable summary card. Purely presentational (no client hooks) so it can
 * be rendered by server pages (share links), client dialogs and image export.
 */
export function SummaryCard({ data }: { data: WrappedData }) {
  const topLanguage = data.languages.languages[0];
  const avatarSrc = toExportableAvatarUrl(data.profile.avatarUrl || null);

  const stats: Array<{ label: string; value: string }> = [
    { label: "Contributions", value: formatNumber(data.activity.totalContributions) },
    { label: "Commits", value: formatNumber(data.activity.commits) },
    {
      label: "Pull requests",
      value: formatNumber(data.collaboration.prsCreated),
    },
    { label: "Reviews", value: formatNumber(data.activity.reviews) },
    { label: "Longest streak", value: `${formatNumber(data.streaks.longest)} days` },
    { label: "Active days", value: formatNumber(data.activity.activeDays) },
  ];

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-border-strong bg-surface text-foreground shadow-card">
      {/* header — polished white chrome panel */}
      <div className="relative overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#f0f0f0_45%,#d6d6d6_100%)] px-6 pb-10 pt-6 text-black sm:px-8">
        <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_20%_20%,#fff_0,transparent_45%),radial-gradient(circle_at_85%_75%,#fff_0,transparent_40%)]" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <LogoMark size={28} className="rounded-lg ring-1 ring-black/20" />
            <p className="text-sm font-extrabold text-black">
              GitHub Wrapped · {data.period.label}
            </p>
          </div>
          <GithubMark className="size-5 text-black/70" />
        </div>

        <div className="relative mt-8 flex items-center gap-4">
          {avatarSrc ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={avatarSrc}
              alt={`${data.profile.login}'s avatar`}
              width={64}
              height={64}
              crossOrigin="anonymous"
              decoding="sync"
              className="size-16 rounded-2xl border-2 border-black/20 object-cover"
            />
          ) : (
            <div className="size-16 rounded-2xl border-2 border-black/20 bg-black/10" />
          )}
          <div>
            <p className="text-xl font-extrabold text-black">
              {data.profile.name ?? data.profile.login}
            </p>
            <p className="text-sm text-black/70">@{data.profile.login}</p>
          </div>
        </div>

        <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.18em] text-black/60">
          {data.period.range}
        </p>
      </div>

      {/* body */}
      <div className="px-6 pb-7 pt-6 sm:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
              Total contributions
            </p>
            <p className="mt-1 text-5xl font-semibold tabular-nums tracking-tight text-gradient">
              {formatNumber(data.activity.totalContributions)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
              Developer personality
            </p>
            <p className="mt-1 max-w-[220px] text-sm font-semibold leading-snug">
              {data.personality.title}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2.5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border bg-surface-2/70 px-3 py-3"
            >
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted">
                {stat.label}
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {topLanguage ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-surface-2 px-3 py-1 text-xs font-medium">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: monoFromHex(topLanguage.color) }}
              />
              {topLanguage.name}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface-2 px-3 py-1 text-xs font-medium">
            {data.personality.tagline}
          </span>
        </div>

        <p className="mt-6 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-2">
          Every number comes from this GitHub account&apos;s own data — contributions from
          GitHub&apos;s contribution graph, PR/issue totals from GitHub search.
          github-wrap
        </p>
      </div>
    </div>
  );
}
