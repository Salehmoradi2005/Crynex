"use client";

import { Button, Card } from "@heroui/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Sparkline } from "@/components/charts/sparkline";
import { Dialog } from "@/components/ui/dialog";
import { LastUpdated } from "@/components/ui/last-updated";
import { EmptyState, ErrorState, RowsSkeleton } from "@/components/ui/states";
import { useCoinsByIds } from "@/hooks/queries";
import { formatPrice } from "@/lib/utils/format";
import { useHydration } from "@/store/hydration";
import { usePreferences } from "@/store/preferences";
import { useWatchlist } from "@/store/watchlist";
import { CoinLink } from "./coin-identity";
import { CoinSearch } from "./coin-search-results";
import { PercentChange } from "./percent-change";
import { WatchButton } from "./watch-button";

export function WatchlistView() {
  const ready = useHydration((s) => s.ready);
  const ids = useWatchlist((s) => s.ids);
  const toggle = useWatchlist((s) => s.toggle);
  const currency = usePreferences((s) => s.currency);
  const { data, error, isFetching, refetch } = useCoinsByIds(ids);
  const [adding, setAdding] = useState(false);

  const coins = (data?.data ?? []).filter((c) => ids.includes(c.id));
  const missing = data ? ids.filter((id) => !coins.some((c) => c.id === id)) : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Watchlist</h1>
        <div className="flex flex-wrap items-center gap-3">
          {ids.length > 0 && <LastUpdated fetchedAt={data?.fetchedAt} stale={data?.stale} error={error} isFetching={isFetching} onRefresh={() => void refetch()} />}
          <Button size="sm" onPress={() => setAdding(true)}><Plus className="size-4" aria-hidden /> Add coin</Button>
        </div>
      </div>

      {!ready ? (
        <RowsSkeleton rows={4} />
      ) : ids.length === 0 ? (
        <EmptyState title="Your watchlist is empty">
          <p className="text-sm text-muted">Add a coin here, or press the star next to any coin.</p>
        </EmptyState>
      ) : error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <RowsSkeleton rows={4} />
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {coins.map((coin) => (
              <li key={coin.id}>
                <Card className="gap-3 border border-border p-4 transition-transform hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <CoinLink coin={coin} />
                    <WatchButton id={coin.id} name={coin.name} />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="tabular text-xl font-semibold">{formatPrice(coin.price, currency)}</p>
                      <p className="text-xs text-muted"><PercentChange value={coin.change24h} /> in 24h</p>
                    </div>
                    <Sparkline data={coin.sparkline} />
                  </div>
                </Card>
              </li>
            ))}
          </ul>
          {missing.length > 0 && !isFetching && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              No data right now for:
              {missing.map((id) => <Button key={id} size="sm" variant="secondary" onPress={() => toggle(id)}>Remove {id}</Button>)}
            </div>
          )}
        </>
      )}

      <Dialog isOpen={adding} onOpenChange={setAdding} title="Add to watchlist">
        <CoinSearch autoFocus onSelect={(coin) => { if (!ids.includes(coin.id)) toggle(coin.id); setAdding(false); }} />
      </Dialog>
    </div>
  );
}
