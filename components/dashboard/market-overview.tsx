"use client";

import { Activity, Bitcoin, Coins, Globe, TrendingUp } from "lucide-react";
import { PercentChange } from "@/components/crypto/percent-change";
import { LastUpdated } from "@/components/ui/last-updated";
import { ErrorState } from "@/components/ui/states";
import { useGlobal } from "@/hooks/queries";
import { formatCompact, formatPercent } from "@/lib/utils/format";
import { usePreferences } from "@/store/preferences";
import { StatCard } from "./stat-card";

export function MarketOverview() {
  const currency = usePreferences((s) => s.currency);
  const { data, error, isPending, isFetching, refetch } = useGlobal();
  const stats = data?.data;
  const change = stats?.marketCapChange24h;

  return (
    <section aria-labelledby="overview-title" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 id="overview-title" className="text-2xl font-semibold tracking-tight">Market overview</h1>
        <LastUpdated fetchedAt={data?.fetchedAt} stale={data?.stale} error={error} isFetching={isFetching} onRefresh={() => void refetch()} />
      </div>
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Total market cap" icon={Globe} loading={isPending} value={formatCompact(stats?.totalMarketCap, currency)} footer={<><PercentChange value={change} /> in 24h</>} />
          <StatCard label="24h volume" icon={Activity} loading={isPending} value={formatCompact(stats?.totalVolume, currency)}
            footer={stats?.totalVolume && stats.totalMarketCap ? `${((stats.totalVolume / stats.totalMarketCap) * 100).toFixed(2)}% of market cap` : null} />
          <StatCard label="Bitcoin dominance" icon={Bitcoin} loading={isPending} value={stats?.btcDominance == null ? "—" : `${stats.btcDominance.toFixed(2)}%`} footer="Share of total market cap" />
          <StatCard label="Market cap change (24h)" icon={TrendingUp} loading={isPending} value={formatPercent(change)} footer={<><PercentChange value={change} /> USD basis</>} />
          <StatCard label="Tracked cryptocurrencies" icon={Coins} loading={isPending} value={stats?.activeCoins?.toLocaleString("en-US") ?? "—"} footer="Active on CoinGecko" />
        </div>
      )}
    </section>
  );
}
