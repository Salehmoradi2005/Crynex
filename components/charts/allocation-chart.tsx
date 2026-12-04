"use client";

import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCompact } from "@/lib/utils/format";
import type { Holding } from "@/lib/utils/portfolio";
import type { Currency } from "@/types/crypto";

const SLOTS = 6;

interface Slice {
  name: string;
  value: number;
  share: number;
  fill: string;
}

/** Colours are assigned by coin id order so a price move never repaints a coin. */
function toSlices(holdings: Holding[]): Slice[] {
  const open = holdings.filter((h) => (h.value ?? 0) > 0);
  const top = open.slice(0, SLOTS).sort((a, b) => a.coin.id.localeCompare(b.coin.id));
  const slices = top.map((h, i) => ({ name: h.coin.name, value: h.value ?? 0, share: h.allocation ?? 0, fill: `var(--series-${i + 1})` }));
  const rest = open.slice(SLOTS);
  if (rest.length) {
    slices.push({
      name: "Other",
      value: rest.reduce((s, h) => s + (h.value ?? 0), 0),
      share: rest.reduce((s, h) => s + (h.allocation ?? 0), 0),
      fill: "var(--series-other)",
    });
  }
  return slices.sort((a, b) => b.value - a.value);
}

export function AllocationChart({ holdings, currency }: { holdings: Holding[]; currency: Currency }) {
  const slices = toSlices(holdings);
  if (!slices.length) return <p className="py-10 text-center text-sm text-muted">No priced holdings to chart.</p>;
  return (
    <div className="grid items-center gap-4 sm:grid-cols-2">
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="95%" stroke="var(--surface)" strokeWidth={2} isAnimationActive={false} />
            <Tooltip
              content={({ active, payload }) => {
                const slice = payload?.[0]?.payload as Slice | undefined;
                return active && slice ? (
                  <div className="rounded-lg border border-border bg-overlay px-3 py-2 text-xs shadow-lg">
                    {slice.name}: {formatCompact(slice.value, currency)} ({slice.share.toFixed(1)}%)
                  </div>
                ) : null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="space-y-2 text-sm">
        {slices.map((s) => (
          <li key={s.name} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: s.fill }} />
            <span className="truncate">{s.name}</span>
            <span className="tabular ml-auto text-muted">{s.share.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
