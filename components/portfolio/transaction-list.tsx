"use client";

import { Button, Table } from "@heroui/react";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { formatDate, formatPrice, formatQuantity } from "@/lib/utils/format";
import { sortTransactions } from "@/lib/utils/portfolio";
import { usePortfolio } from "@/store/portfolio";

export function TransactionList() {
  const transactions = usePortfolio((s) => s.transactions);
  const remove = usePortfolio((s) => s.remove);
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="space-y-2" aria-labelledby="tx-title">
      <h2 id="tx-title" className="font-semibold">Transactions</h2>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Table>
        <Table.ScrollContainer>
          <Table.Content aria-label="Transaction history" className="min-w-[640px]">
            <Table.Header>
              {["Date", "Type", "Coin", "Quantity", "Price", "Actions"].map((h) => <Table.Column key={h} id={h} isRowHeader={h === "Coin"}>{h}</Table.Column>)}
            </Table.Header>
            <Table.Body>
              {sortTransactions(transactions).reverse().map((t) => (
                <Table.Row key={t.id} id={t.id}>
                  <Table.Cell>{formatDate(t.date)}</Table.Cell>
                  <Table.Cell className={`capitalize ${t.type === "buy" ? "text-success" : "text-danger"}`}>{t.type}</Table.Cell>
                  <Table.Cell>{t.coin.name}</Table.Cell>
                  <Table.Cell className="tabular">{formatQuantity(t.quantity)}</Table.Cell>
                  <Table.Cell className="tabular">{formatPrice(t.price, t.currency)}</Table.Cell>
                  <Table.Cell>
                    <Button isIconOnly size="sm" variant="ghost" aria-label={`Delete ${t.type} of ${t.coin.name}`}
                      onPress={() => { if (window.confirm("Delete this transaction?")) setError(remove(t.id)); }}>
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </section>
  );
}
