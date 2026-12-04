"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompact, formatPercent, formatPrice } from "@/lib/utils/format";
import type { ChartRange, Currency, PricePoint } from "@/types/crypto";

function axisLabel(time: number, range: ChartRange) {
  const date = new Date(time);
  if (range === "1") return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  if (range === "365" || range === "max") return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function PointTooltip({ point, first, currency }: { point: PricePoint; first: number; currency: Currency }) {
  return (
    <div className="rounded-lg border border-border bg-overlay px-3 py-2 text-xs shadow-lg">
      <p className="text-muted">{new Date(point.time).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
      <p className="tabular text-sm font-semibold">{formatPrice(point.price, currency)}</p>
      {first ? <p className="tabular text-muted">{formatPercent((point.price / first - 1) * 100)} since start</p> : null}
    </div>
  );
}

export function PriceChart({ data, range, currency }: { data: PricePoint[]; range: ChartRange; currency: Currency }) {
  const first = data[0]?.price ?? 0;
  const up = (data[data.length - 1]?.price ?? 0) >= first;
  const color = up ? "var(--success)" : "var(--danger)";
  return (
    <div className="h-72 w-full sm:h-96">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
          <defs>
            <linearGradient id="price-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(t: number) => axisLabel(t, range)}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={40}
          />
          <YAxis
            orientation="right"
            domain={["auto", "auto"]}
            tickFormatter={(v: number) => (Math.abs(v) < 1000 ? formatPrice(v, currency) : formatCompact(v, currency))}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={72}
          />
          <Tooltip
            cursor={{ stroke: "var(--muted)", strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as PricePoint | undefined;
              return active && point ? <PointTooltip point={point} first={first} currency={currency} /> : null;
            }}
          />
          <Area type="linear" dataKey="price" stroke={color} strokeWidth={2} fill="url(#price-fill)" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
