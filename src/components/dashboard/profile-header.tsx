import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  CalendarClock,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";

import { GithubMark } from "@/components/shared/github-icon";
import { Badge } from "@/components/ui/badge";
import { formatAccountAge, formatNumber } from "@/lib/format";
import type { PeriodOption } from "@/lib/analytics/period";
import type { WrappedData } from "@/lib/analytics/types";
import { PeriodSelector } from "@/components/wrapped/period-selector";
import { RefreshButton } from "./refresh-button";

export function ProfileHeader({
  data,
  periods,
  currentPeriodId,
}: {
  data: WrappedData;
  periods: PeriodOption[];
  currentPeriodId: string;
}) {
  const { profile, period } = data;

  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4 sm:gap-5">
          {profile.avatarUrl ? (
            <Image
              src={profile.avatarUrl}
              alt={`${profile.login}'s avatar`}
              width={80}
              height={80}
              priority
              className="size-16 rounded-2xl border border-border-strong sm:size-20"
            />
          ) : (
            <div className="size-16 rounded-2xl border border-border-strong bg-surface-3 sm:size-20" />
          )}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {profile.name ?? profile.login}
            </h1>
            <a
              href={profile.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent-2"
            >
              <GithubMark className="size-3.5" />@{profile.login}
            </a>
            {profile.bio ? (
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{profile.bio}</p>
            ) : null}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-2">
              {profile.company ? (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-3.5" aria-hidden="true" />
                  {profile.company}
                </span>
              ) : null}
              {profile.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {profile.location}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-3.5" aria-hidden="true" />
                Joined {formatAccountAge(profile.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden="true" />
                {formatNumber(profile.followers)} followers · {formatNumber(profile.following)} following
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <Badge variant="glass" className="px-3 py-1 text-xs">
            <CalendarClock className="size-3.5" aria-hidden="true" />
            {period.label} · {period.range}
          </Badge>
          <div className="flex flex-wrap items-center gap-2">
            <RefreshButton />
            <Link
              href="/wrapped"
              className="shine inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-transform hover:scale-105"
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              Open Wrapped
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <PeriodSelector
          periods={periods}
          currentPeriodId={currentPeriodId}
          basePath="/dashboard"
        />
      </div>
    </section>
  );
}
