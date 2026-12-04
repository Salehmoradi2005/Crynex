import type { MarketCoin } from "../../types/crypto.ts";

export type SortKey = "rank" | "name" | "price" | "change24h" | "change7d" | "marketCap" | "volume24h";

export function filterCoins(coins: MarketCoin[], term: string): MarketCoin[] {
  const q = term.trim().toLowerCase();
  if (!q) return coins;
  return coins.filter((c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q));
}

/** Missing values sort last in both directions. */
export function sortCoins(coins: MarketCoin[], key: SortKey, direction: "ascending" | "descending"): MarketCoin[] {
  const sign = direction === "ascending" ? 1 : -1;
  return [...coins].sort((a, b) => {
    if (key === "name") return sign * a.name.localeCompare(b.name);
    const x = a[key];
    const y = b[key];
    if (x === null) return y === null ? 0 : 1;
    if (y === null) return -1;
    return sign * (x - y);
  });
}

export function pageNumbers(page: number, total: number): (number | "gap")[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, total])].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return wanted.flatMap((p, i) => (i > 0 && p - wanted[i - 1] > 1 ? (["gap", p] as const) : [p]));
}
