"use client";

import { Table } from "@heroui/react";
import { CoinLink } from "@/components/crypto/coin-identity";
import { PercentChange } from "@/components/crypto/percent-change";
import { formatPrice, formatQuantity, trendClass } from "@/lib/utils/format";
import type { Holding } from "@/lib/utils/portfolio";
import type { Currency } from "@/types/crypto";

const HEADINGS = ["Asset", "Holdings", "Avg. cost", "Price", "Value", "Unrealized P/L", "Realized P/L", "Allocation"];

export function HoldingsTable({ holdings, currency }: { holdings: Holding[]; currency: Currency }) {
  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label="Asset performance" className="min-w-[900px]">
          <Table.Header>
            {HEADINGS.map((h, i) => <Table.Column key={h} id={h} isRowHeader={i === 0} className={i ? "text-end" : undefined}>{h}</Table.Column>)}
          </Table.Header>
          <Table.Body>
            {holdings.map((h) => (
              <Table.Row key={`${h.coin.id}-${currency}`} id={h.coin.id}>
                <Table.Cell><CoinLink coin={h.coin} /></Table.Cell>
                <Table.Cell className="tabular text-end">{formatQuantity(h.quantity)}</Table.Cell>
                <Table.Cell className="tabular text-end">{h.quantity ? formatPrice(h.averageCost, currency) : "—"}</Table.Cell>
                <Table.Cell className="tabular text-end">{formatPrice(h.price, currency)}</Table.Cell>
                <Table.Cell className="tabular text-end font-medium">{formatPrice(h.value, currency)}</Table.Cell>
                <Table.Cell className="text-end">
                  <span className={`tabular block ${trendClass(h.unrealized)}`}>{formatPrice(h.unrealized, currency)}</span>
                  <span className="text-xs"><PercentChange value={h.unrealizedPercent} /></span>
                </Table.Cell>
                <Table.Cell className={`tabular text-end ${trendClass(h.realized)}`}>{formatPrice(h.realized, currency)}</Table.Cell>
                <Table.Cell className="tabular text-end">{h.allocation === null ? "—" : `${h.allocation.toFixed(1)}%`}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}
