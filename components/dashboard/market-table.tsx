"use client";

import { Input, Pagination, type SortDescriptor } from "@heroui/react";
import { useState } from "react";
import { CoinTable } from "@/components/crypto/coin-table";
import { LastUpdated } from "@/components/ui/last-updated";
import { OptionMenu } from "@/components/ui/option-menu";
import { EmptyState, ErrorState, RowsSkeleton } from "@/components/ui/states";
import { useMarkets } from "@/hooks/queries";
import { filterCoins, pageNumbers, sortCoins, type SortKey } from "@/lib/utils/market";
import { usePreferences } from "@/store/preferences";

export function MarketTable() {
  const { data, error, isPending, isFetching, refetch } = useMarkets();
  const pageSize = usePreferences((s) => s.pageSize);
  const setPageSize = usePreferences((s) => s.setPageSize);
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortDescriptor>({ column: "rank", direction: "ascending" });

  const rows = sortCoins(filterCoins(data?.data ?? [], term), sort.column as SortKey, sort.direction);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, totalPages);
  const visible = rows.slice((current - 1) * pageSize, current * pageSize);

  return (
    <section aria-labelledby="markets-title" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="markets-title" className="text-lg font-semibold">Top 250 by market cap</h2>
        <LastUpdated fetchedAt={data?.fetchedAt} stale={data?.stale} error={error} isFetching={isFetching} onRefresh={() => void refetch()} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Input aria-label="Filter by name or symbol" placeholder="Filter by name or symbol" className="w-full sm:w-72" value={term}
          onChange={(e) => { setTerm(e.target.value); setPage(1); }} />
        <div className="ml-auto">
          <OptionMenu label="Rows per page" value={pageSize} onChange={(n) => { setPageSize(n); setPage(1); }}
            options={[10, 25, 50].map((n) => ({ value: n, label: `${n} rows` }))} />
        </div>
      </div>

      {isPending ? (
        <RowsSkeleton />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title={term ? `No match for “${term}” in the top 250` : "No market data available"}>
          {term ? <p className="text-sm text-muted">Use the search in the top bar to find other coins.</p> : null}
        </EmptyState>
      ) : (
        <>
          <CoinTable coins={visible} label="Cryptocurrency markets" sort={sort} onSortChange={(next) => { setSort(next); setPage(1); }} />
          <Pagination className="flex-wrap justify-between gap-2">
            <Pagination.Summary>{(current - 1) * pageSize + 1}–{(current - 1) * pageSize + visible.length} of {rows.length}</Pagination.Summary>
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous aria-label="Previous page" isDisabled={current === 1} onPress={() => setPage(current - 1)}>
                  <Pagination.PreviousIcon />
                </Pagination.Previous>
              </Pagination.Item>
              {pageNumbers(current, totalPages).map((p, i) => (
                <Pagination.Item key={p === "gap" ? `gap-${i}` : p}>
                  {p === "gap" ? <Pagination.Ellipsis /> : <Pagination.Link isActive={p === current} onPress={() => setPage(p)}>{p}</Pagination.Link>}
                </Pagination.Item>
              ))}
              <Pagination.Item>
                <Pagination.Next aria-label="Next page" isDisabled={current === totalPages} onPress={() => setPage(current + 1)}>
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination>
        </>
      )}
    </section>
  );
}
