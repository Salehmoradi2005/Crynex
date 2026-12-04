"use client";

import { Button, Input, Tabs } from "@heroui/react";
import { useState } from "react";
import { CoinLogo } from "@/components/crypto/coin-identity";
import { CoinSearch } from "@/components/crypto/coin-search-results";
import { usePortfolio } from "@/store/portfolio";
import { usePreferences } from "@/store/preferences";
import type { CoinRef, TransactionType } from "@/types/portfolio";

const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

export function TransactionForm({ initialCoin, onDone }: { initialCoin?: CoinRef; onDone: () => void }) {
  const currency = usePreferences((s) => s.currency);
  const add = usePortfolio((s) => s.add);
  const [coin, setCoin] = useState<CoinRef | null>(initialCoin ?? null);
  const [type, setType] = useState<TransactionType>("buy");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState(today);
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const q = Number(quantity);
    const p = Number(price);
    if (!coin) return setError("Select a cryptocurrency.");
    if (!(q > 0) || !Number.isFinite(q)) return setError("Quantity must be greater than zero.");
    if (price.trim() === "" || !(p >= 0) || !Number.isFinite(p)) return setError("Enter a price of zero or more.");
    if (!date || date > today()) return setError("Choose a date that isn't in the future.");
    const problem = add({ coin, type, quantity: q, price: p, currency, date });
    if (problem) return setError(problem);
    onDone();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Tabs selectedKey={type} onSelectionChange={(key) => setType(key === "sell" ? "sell" : "buy")}>
        <Tabs.ListContainer>
          <Tabs.List aria-label="Transaction type">
            <Tabs.Tab id="buy">Buy<Tabs.Indicator /></Tabs.Tab>
            <Tabs.Tab id="sell">Sell<Tabs.Indicator /></Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="buy" className="sr-only">Recording a purchase</Tabs.Panel>
        <Tabs.Panel id="sell" className="sr-only">Recording a sale</Tabs.Panel>
      </Tabs>

      {coin ? (
        <div className="flex items-center gap-3 rounded-lg border border-border p-3">
          <CoinLogo src={coin.image} />
          <span>{coin.name} <span className="text-xs uppercase text-muted">{coin.symbol}</span></span>
          <Button size="sm" variant="ghost" className="ml-auto" onPress={() => setCoin(null)}>Change</Button>
        </div>
      ) : (
        <CoinSearch onSelect={({ id, name, symbol, image }) => { setCoin({ id, name, symbol, image }); setError(null); }} />
      )}

      <label className="block space-y-1 text-sm">Quantity
        <Input className="w-full" type="number" inputMode="decimal" min="0" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </label>
      <label className="block space-y-1 text-sm">Price per coin ({currency.toUpperCase()})
        <Input className="w-full" type="number" inputMode="decimal" min="0" step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
      </label>
      <label className="block space-y-1 text-sm">Date
        <Input className="w-full" type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} />
      </label>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="submit" className="w-full">Save {type === "buy" ? "purchase" : "sale"}</Button>
    </form>
  );
}
