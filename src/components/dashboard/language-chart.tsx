"use client";

import * as React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { AnimatedBar, Reveal } from "@/components/shared/motion";
import { SourceBadge } from "@/components/shared/source-badge";
import { formatPercent, monoFromHex, monoShade } from "@/lib/utils";
import type { WrappedData } from "@/lib/analytics/types";

export function LanguageChart({ data }: { data: WrappedData }) {
  const languages = data.languages.languages.slice(0, 6);
  const top = languages[0];

  return (
    <section aria-label="Language distribution">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Language distribution</h2>
        <SourceBadge source="derived" method={data.languages.method} />
      </div>

      <Reveal className="glass mt-4 rounded-2xl p-5 transition-colors duration-200 hover:border-white/20">
        {languages.length > 0 ? (
          <div className="grid items-center gap-6 sm:grid-cols-[240px_1fr]">
            <div className="relative mx-auto h-[220px] w-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#161616",
                      border: "1px solid #2e2e2e",
                      borderRadius: "12px",
                      color: "#ffffff",
                      fontSize: 12,
                    }}
                    formatter={(value, _name, item) => {
                      const share = Number(value);
                      return [formatPercent(share), String((item?.payload as { name?: string })?.name ?? "")];
                    }}
                  />
                  <Pie
                    data={languages}
                    dataKey="percent"
                    nameKey="name"
                    innerRadius="62%"
                    outerRadius="92%"
                    paddingAngle={2}
                    stroke="none"
                    animationDuration={900}
                  >
                    {languages.map((language, index) => (
                      <Cell key={language.name} fill={monoFromHex(language.color) ?? monoShade(index, languages.length)} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[11px] uppercase tracking-wider text-muted">Top</p>
                <p className="mt-0.5 max-w-[130px] truncate text-center text-lg font-semibold">
                  {top?.name}
                </p>
                <p className="text-sm tabular-nums text-muted">
                  {top ? formatPercent(top.percent, 0) : ""}
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {languages.map((language, index) => (
                <li
                  key={language.name}
                  className="rounded-xl px-2 py-1.5 transition-colors hover:bg-white/[0.04]"
                >
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: monoFromHex(language.color) ?? monoShade(index, languages.length) }}
                      />
                      <span className="truncate">{language.name}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted">
                      {formatPercent(language.percent)}
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <AnimatedBar
                      percent={Math.max(2, language.percent * 100)}
                      delay={index * 0.06}
                      className="bg-[linear-gradient(180deg,#ffffff,#a8a8a8)]"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-muted-2">
            No language mix for this period — commit to a repository and come back.
          </p>
        )}
      </Reveal>
    </section>
  );
}
