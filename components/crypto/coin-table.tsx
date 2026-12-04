"use client";

import { Table, type SortDescriptor } from "@heroui/react";
import { Sparkline } from "@/components/charts/sparkline";
import { formatCompact, formatPrice } from "@/lib/utils/format";
import type { SortKey } from "@/lib/utils/market";
import { usePreferences } from "@/store/preferences";
import type { MarketCoin } from "@/types/crypto";
import { CoinLink } from "./coin-identity";
import { PercentChange } from "./percent-change";
import { WatchButton } from "./watch-button";

const COLUMNS: { id: SortKey | "watch" | "supply" | "trend"; label: string; sortable?: boolean; end?: boolean }[] = [
  { id: "watch", label: "Watch" },
  { id: "rank", label: "#", sortable: true },
  { id: "name", label: "Name", sortable: true },
  { id: "price", label: "Price", sortable: true, end: true },
  { id: "change24h", label: "24h", sortable: true, end: true },
  { id: "change7d", label: "7d", sortable: true, end: true },
  { id: "marketCap", label: "Market cap", sortable: true, end: true },
  { id: "volume24h", label: "Volume (24h)", sortable: true, end: true },
  { id: "supply", label: "Circulating supply", end: true },
  { id: "trend", label: "Last 7 days", end: true },
];

interface Props {
  coins: MarketCoin[];
  label: string;
  sort: SortDescriptor;
  onSortChange: (sort: SortDescriptor) => void;
}

export function CoinTable({ coins, label, sort, onSortChange }: Props) {
  const currency = usePreferences((s) => s.currency);
  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label={label} className="min-w-[1100px]" sortDescriptor={sort} onSortChange={onSortChange}>
          <Table.Header>
            {COLUMNS.map((column) => (
              <Table.Column key={column.id} id={column.id} isRowHeader={column.id === "name"} allowsSorting={column.sortable} className={column.end ? "text-end" : undefined}>
                {({ sortDirection }) =>
                  column.sortable ? (
                    <Table.SortableColumnHeader sortDirection={sortDirection}>{column.label}</Table.SortableColumnHeader>
                  ) : column.id === "watch" ? (
                    <span className="sr-only">{column.label}</span>
                  ) : (
                    column.label
                  )
                }
              </Table.Column>
            ))}
          </Table.Header>
          <Table.Body>
            {coins.map((coin) => (
              <Table.Row key={`${coin.id}-${currency}`} id={coin.id}>
                <Table.Cell><WatchButton id={coin.id} name={coin.name} /></Table.Cell>
                <Table.Cell className="tabular text-muted">{coin.rank ?? "—"}</Table.Cell>
                <Table.Cell><CoinLink coin={coin} /></Table.Cell>
                <Table.Cell className="tabular text-end font-medium">{formatPrice(coin.price, currency)}</Table.Cell>
                <Table.Cell className="text-end"><PercentChange value={coin.change24h} /></Table.Cell>
                <Table.Cell className="text-end"><PercentChange value={coin.change7d} /></Table.Cell>
                <Table.Cell className="tabular text-end">{formatCompact(coin.marketCap, currency)}</Table.Cell>
                <Table.Cell className="tabular text-end">{formatCompact(coin.volume24h, currency)}</Table.Cell>
                <Table.Cell className="tabular text-end">{formatCompact(coin.circulatingSupply)} <span className="uppercase text-muted">{coin.symbol}</span></Table.Cell>
                <Table.Cell><div className="flex justify-end"><Sparkline data={coin.sparkline} /></div></Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}
