"use client";

import { Card, Skeleton, Tabs } from "@heroui/react";
import { useState } from "react";
import { PriceChart } from "@/components/charts/price-chart";
import { ErrorState } from "@/components/ui/states";
import { useChart } from "@/hooks/queries";
import { usePreferences } from "@/store/preferences";
import { CHART_RANGES, type ChartRange } from "@/types/crypto";
import { PercentChange } from "./percent-change";

const LABELS: Record<ChartRange, string> = { "1": "24H", "7": "7D", "30": "30D", "90": "90D", "365": "1Y", max: "All" };

export function PriceHistory({ id, allTimeHistory }: { id: string; allTimeHistory: boolean }) {
  const [range, setRange] = useState<ChartRange>("7");
  const currency = usePreferences((s) => s.currency);
  const { data, error, isPending, refetch } = useChart(id, range);
  const points = data?.data ?? [];
  const change = points.length > 1 && points[0].price ? (points[points.length - 1].price / points[0].price - 1) * 100 : null;

  return (
    <Card className="gap-4 border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Price history <span className="ml-2 text-sm font-normal"><PercentChange value={change} /></span></h2>
        <Tabs selectedKey={range} onSelectionChange={(key) => setRange(CHART_RANGES.find((r) => r === key) ?? "7")}>
          <Tabs.ListContainer>
            <Tabs.List aria-label="Chart timeframe">
              {CHART_RANGES.map((r) => (
                <Tabs.Tab key={r} id={r} isDisabled={r === "max" && !allTimeHistory}>
                  {LABELS[r]}
                  <Tabs.Indicator />
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.ListContainer>
          {CHART_RANGES.map((r) => <Tabs.Panel key={r} id={r} className="sr-only">{LABELS[r]} chart shown below</Tabs.Panel>)}
        </Tabs>
      </div>
      {isPending ? (
        <Skeleton className="h-72 w-full rounded-lg sm:h-96" />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : points.length < 2 ? (
        <p className="py-24 text-center text-sm text-muted">No price history for this period.</p>
      ) : (
        <PriceChart data={points} range={range} currency={currency} />
      )}
      {!allTimeHistory && <p className="text-xs text-muted">“All” needs a paid CoinGecko plan; free access covers up to one year.</p>}
    </Card>
  );
}
