"use client";

import { Button, Card, Skeleton } from "@heroui/react";
import { ArrowLeft, ExternalLink, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TransactionDialog } from "@/components/portfolio/transaction-dialog";
import { LastUpdated } from "@/components/ui/last-updated";
import { ErrorState, RowsSkeleton } from "@/components/ui/states";
import { useCoin } from "@/hooks/queries";
import { formatCompact, formatDate, formatPrice } from "@/lib/utils/format";
import { usePreferences } from "@/store/preferences";
import { CoinLogo } from "./coin-identity";
import { PercentChange } from "./percent-change";
import { PriceHistory } from "./price-history";
import { WatchButton } from "./watch-button";

function Stat({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <Card className="gap-1 border border-border p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="tabular text-lg font-semibold">{value}</p>
      {note ? <p className="text-xs text-muted">{note}</p> : null}
    </Card>
  );
}

export function CoinDetailView({ id }: { id: string }) {
  const currency = usePreferences((s) => s.currency);
  const { data, error, isFetching, refetch } = useCoin(id);
  const [adding, setAdding] = useState(false);
  const coin = data?.data;

  if (!coin) {
    return error ? (
      <ErrorState error={error} onRetry={() => void refetch()} />
    ) : (
      <div className="space-y-4"><Skeleton className="h-20 w-full rounded-lg" /><Skeleton className="h-96 w-full rounded-lg" /><RowsSkeleton rows={3} /></div>
    );
  }

  const supply = (v: number | null) => (v === null ? "—" : `${formatCompact(v)} ${coin.symbol.toUpperCase()}`);
  const changes: [string, number | null][] = [["24h", coin.change24h], ["7d", coin.change7d], ["30d", coin.change30d], ["1y", coin.change1y]];

  return (
    <div className="space-y-5">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"><ArrowLeft className="size-4" aria-hidden /> Markets</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <CoinLogo src={coin.image} size={40} />
            <h1 className="text-2xl font-semibold">{coin.name} <span className="text-base uppercase text-muted">{coin.symbol}</span></h1>
            {coin.rank ? <span className="rounded-md border border-border px-2 py-0.5 text-xs text-muted">#{coin.rank}</span> : null}
            <WatchButton id={coin.id} name={coin.name} />
          </div>
          <p className="tabular text-4xl font-semibold tracking-tight">{formatPrice(coin.price, currency)}</p>
          <ul className="flex flex-wrap gap-4 text-sm">
            {changes.map(([label, value]) => <li key={label} className="flex gap-1.5"><span className="text-muted">{label}</span><PercentChange value={value} /></li>)}
          </ul>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Button onPress={() => setAdding(true)}><Plus className="size-4" aria-hidden /> Add transaction</Button>
          <LastUpdated fetchedAt={data.fetchedAt} stale={data.stale} error={error} isFetching={isFetching} onRefresh={() => void refetch()} />
        </div>
      </div>

      <PriceHistory id={coin.id} allTimeHistory={coin.allTimeHistory} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Market cap" value={formatCompact(coin.marketCap, currency)} />
        <Stat label="24h trading volume" value={formatCompact(coin.volume24h, currency)} />
        <Stat label="24h high" value={formatPrice(coin.high24h, currency)} />
        <Stat label="24h low" value={formatPrice(coin.low24h, currency)} />
        <Stat label="All-time high" value={formatPrice(coin.ath, currency)} note={<>{formatDate(coin.athDate)} · <PercentChange value={coin.athChange} /></>} />
        <Stat label="All-time low" value={formatPrice(coin.atl, currency)} note={<>{formatDate(coin.atlDate)} · <PercentChange value={coin.atlChange} /></>} />
        <Stat label="Circulating supply" value={supply(coin.circulatingSupply)} />
        <Stat label="Maximum supply" value={supply(coin.maxSupply)} note={coin.maxSupply === null ? "No maximum reported" : undefined} />
      </div>

      {(coin.description || coin.homepage) && (
        <Card className="gap-3 border border-border p-4">
          <h2 className="font-semibold">About {coin.name}</h2>
          {coin.description && <p className="line-clamp-6 text-sm leading-relaxed text-muted">{coin.description}</p>}
          {coin.homepage && <a href={coin.homepage} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-accent">Website <ExternalLink className="size-3.5" aria-hidden /></a>}
        </Card>
      )}

      <TransactionDialog isOpen={adding} onOpenChange={setAdding} coin={{ id: coin.id, name: coin.name, symbol: coin.symbol, image: coin.image }} />
    </div>
  );
}
