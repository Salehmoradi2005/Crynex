"use client";

import { Button, Input, Spinner } from "@heroui/react";
import { useState } from "react";
import { errorMessage } from "@/components/ui/states";
import { useSearch } from "@/hooks/queries";
import { useDebounced } from "@/hooks/use-debounced";
import type { SearchResult } from "@/types/crypto";
import { CoinLogo } from "./coin-identity";

/** Search box plus results; used by global search, watchlist and transactions. */
export function CoinSearch({ onSelect, autoFocus }: { onSelect: (coin: SearchResult) => void; autoFocus?: boolean }) {
  const [term, setTerm] = useState("");
  const query = useDebounced(term.trim());
  const { data, error, isFetching } = useSearch(query);
  const results = query.length >= 2 && term.trim().length >= 2 ? (data?.data ?? []) : [];

  return (
    <div className="space-y-2">
      <Input aria-label="Search cryptocurrencies" placeholder="Search by name or symbol" className="w-full" autoFocus={autoFocus} value={term} maxLength={50}
        onChange={(e) => setTerm(e.target.value)} />
      <div className="max-h-64 overflow-y-auto" aria-live="polite">
        {term.trim().length < 2 ? (
          <p className="p-2 text-sm text-muted">Type at least 2 characters.</p>
        ) : error ? (
          <p className="p-2 text-sm text-danger">{errorMessage(error)}</p>
        ) : results.length === 0 ? (
          <div className="p-2 text-sm text-muted">{isFetching || query !== term.trim() ? <Spinner size="sm" /> : "No coins found."}</div>
        ) : (
          <ul>
            {results.map((coin) => (
              <li key={coin.id}>
                <Button variant="ghost" className="h-auto w-full justify-start gap-3 py-2" onPress={() => onSelect(coin)}>
                  <CoinLogo src={coin.image} size={24} />
                  <span className="truncate">{coin.name}</span>
                  <span className="text-xs uppercase text-muted">{coin.symbol}</span>
                  <span className="ml-auto text-xs text-muted">{coin.rank ? `#${coin.rank}` : ""}</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
