"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { LiftCard, Reveal } from "@/components/shared/motion";
import { SourceBadge } from "@/components/shared/source-badge";
import type { WrappedData } from "@/lib/analytics/types";

const AXIS_STYLE = {
  fontSize: 11,
  fill: "#a1a1a1",
};

const TOOLTIP_STYLE = {
  backgroundColor: "#161616",
  border: "1px solid #2e2e2e",
  borderRadius: "12px",
  color: "#ffffff",
  fontSize: 12,
};

export function ActivityTrends({ data }: { data: WrappedData }) {
  const monthly = data.trends.monthly;
  const weekday = data.trends.weekday;

  return (
    <section aria-label="Activity trends">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Activity trends</h2>
        <SourceBadge
          source="derived"
          method="Contributions per calendar month and per weekday, bucketed from daily contribution-graph counts."
        />
      </div>

      <Reveal className="mt-4 grid gap-4 lg:grid-cols-2">
        <LiftCard hoverY={-3} pressScale={1} className="glass rounded-2xl transition-colors duration-200 hover:border-white/25">
          <article className="p-5">
            <h3 className="text-sm font-medium text-muted">Contributions per month</h3>
          <div className="mt-4 h-[260px] w-full">
            {monthly.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gw-area" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1d1d1d" strokeDasharray="4 6" vertical={false} />
                  <XAxis
                    dataKey="labelShort"
                    tick={AXIS_STYLE}
                    tickLine={false}
                    axisLine={{ stroke: "#1d1d1d" }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={AXIS_STYLE}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    width={44}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={{ color: "#a1a1a1" }}
                    formatter={(value) => [Number(value).toLocaleString("en-US"), "Contributions"]}
                    cursor={{ stroke: "#2e2e2e", strokeDasharray: "4 4" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#ffffff"
                    strokeWidth={2.5}
                    fill="url(#gw-area)"
                    animationDuration={900}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-muted-2">
                No monthly activity for this period.
              </p>
            )}
          </div>
          </article>
        </LiftCard>

        <LiftCard hoverY={-3} pressScale={1} className="glass rounded-2xl transition-colors duration-200 hover:border-white/25">
          <article className="p-5">
            <h3 className="text-sm font-medium text-muted">Contributions per weekday</h3>
          <div className="mt-4 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekday} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gw-bars" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#8a8a8a" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1d1d1d" strokeDasharray="4 6" vertical={false} />
                <XAxis
                  dataKey="labelShort"
                  tick={AXIS_STYLE}
                  tickLine={false}
                  axisLine={{ stroke: "#1d1d1d" }}
                />
                <YAxis
                  tick={AXIS_STYLE}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                  width={44}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  labelStyle={{ color: "#a1a1a1" }}
                  formatter={(value) => [Number(value).toLocaleString("en-US"), "Contributions"]}
                  cursor={{ fill: "rgba(255, 255, 255, 0.06)" }}
                />
                <Bar dataKey="total" fill="url(#gw-bars)" radius={[8, 8, 0, 0]} animationDuration={900} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          </article>
        </LiftCard>
      </Reveal>
    </section>
  );
}
