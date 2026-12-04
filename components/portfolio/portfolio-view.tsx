"use client";

import { Button, Card } from "@heroui/react";
import { Briefcase, Layers, PiggyBank, Plus, TrendingUp } from "lucide-react";
import { useState } from "react";
import { AllocationChart } from "@/components/charts/allocation-chart";
import { PercentChange } from "@/components/crypto/percent-change";
import { StatCard } from "@/components/dashboard/stat-card";
import { LastUpdated } from "@/components/ui/last-updated";
import { EmptyState, ErrorState, RowsSkeleton } from "@/components/ui/states";
import { useCoinsByIds, useRates } from "@/hooks/queries";
import { formatPrice } from "@/lib/utils/format";
import { summarizePortfolio } from "@/lib/utils/portfolio";
import { useHydration } from "@/store/hydration";
import { usePortfolio } from "@/store/portfolio";
import { usePreferences } from "@/store/preferences";
import { HoldingsTable } from "./holdings-table";
import { TransactionDialog } from "./transaction-dialog";
import { TransactionList } from "./transaction-list";

export function PortfolioView() {
  const ready = useHydration((s) => s.ready);
  const transactions = usePortfolio((s) => s.transactions);
  const currency = usePreferences((s) => s.currency);
  const [adding, setAdding] = useState(false);

  const ids = [...new Set(transactions.map((t) => t.coin.id))].slice(0, 250);
  const needsRates = ready && transactions.some((t) => t.currency !== currency);
  const markets = useCoinsByIds(ids);
  const rates = useRates(needsRates);

  const prices = Object.fromEntries((markets.data?.data ?? []).map((c) => [c.id, c.price]));
  const summary = markets.data ? summarizePortfolio(transactions, prices, currency, rates.data?.data) : null;
  const failure = (!markets.data && markets.error) || (needsRates && !rates.data && rates.error) || null;
  const retry = () => { void markets.refetch(); if (needsRates) void rates.refetch(); };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Portfolio</h1>
        <div className="flex flex-wrap items-center gap-3">
          {transactions.length > 0 && <LastUpdated fetchedAt={markets.data?.fetchedAt} stale={markets.data?.stale} error={markets.error} isFetching={markets.isFetching} onRefresh={retry} />}
          <Button size="sm" onPress={() => setAdding(true)} isDisabled={!ready}><Plus className="size-4" aria-hidden /> Add transaction</Button>
        </div>
      </div>

      {!ready ? (
        <RowsSkeleton rows={4} />
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions yet">
          <p className="text-sm text-muted">Record a buy to start tracking. Everything stays in this browser.</p>
        </EmptyState>
      ) : (
        <>
          {failure ? (
            <ErrorState error={failure} onRetry={retry} />
          ) : !summary ? (
            <RowsSkeleton rows={4} />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Current value" icon={Briefcase} value={formatPrice(summary.value, currency)} footer={`Cost basis ${formatPrice(summary.costBasis, currency)}`} />
                <StatCard label="Total profit / loss" icon={TrendingUp} value={formatPrice(summary.totalPnl, currency)} footer={<><PercentChange value={summary.totalPnlPercent} /> of amount invested</>} />
                <StatCard label="Realized profit / loss" icon={PiggyBank} value={formatPrice(summary.realized, currency)} footer={`Unrealized ${formatPrice(summary.unrealized, currency)}`} />
                <StatCard label="Assets held" icon={Layers} value={String(summary.holdings.filter((h) => h.quantity > 0).length)} footer={`${transactions.length} transactions`} />
              </div>
              {summary.unpriced > 0 && <p role="status" className="text-sm text-warning">{summary.unpriced} asset(s) have no live price and are excluded from the totals.</p>}
              {needsRates && <p className="text-xs text-muted">Transactions entered in other currencies are converted at today&apos;s exchange rate.</p>}
              <Card className="gap-3 border border-border p-4">
                <h2 className="font-semibold">Allocation</h2>
                <AllocationChart holdings={summary.holdings} currency={currency} />
              </Card>
              <section className="space-y-2" aria-labelledby="perf-title">
                <h2 id="perf-title" className="font-semibold">Asset performance</h2>
                <HoldingsTable holdings={summary.holdings} currency={currency} />
              </section>
            </>
          )}
          <TransactionList />
        </>
      )}
      <TransactionDialog isOpen={adding} onOpenChange={setAdding} />
    </div>
  );
}
