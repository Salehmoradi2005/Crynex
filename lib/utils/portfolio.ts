import type { Currency, FiatRates } from "../../types/crypto.ts";
import type { CoinRef, Transaction } from "../../types/portfolio.ts";

const EPSILON = 1e-9;

export function convert(amount: number, from: Currency, to: Currency, rates: FiatRates | undefined): number | null {
  if (from === to) return amount;
  if (!rates) return null;
  return (amount * rates[to]) / rates[from];
}

/** Chronological order; on the same day buys are applied before sells. */
export function sortTransactions(list: Transaction[]): Transaction[] {
  return [...list].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      Number(a.type === "sell") - Number(b.type === "sell") ||
      a.createdAt - b.createdAt,
  );
}

/** Returns the first sell that would exceed the holdings at that point, if any. */
export function findOversell(list: Transaction[]): Transaction | null {
  const held = new Map<string, number>();
  for (const tx of sortTransactions(list)) {
    const next = (held.get(tx.coin.id) ?? 0) + (tx.type === "buy" ? tx.quantity : -tx.quantity);
    if (next < -EPSILON) return tx;
    held.set(tx.coin.id, next);
  }
  return null;
}

export interface Holding {
  coin: CoinRef;
  quantity: number;
  costBasis: number;
  averageCost: number;
  invested: number;
  realized: number;
  price: number | null;
  value: number | null;
  unrealized: number | null;
  unrealizedPercent: number | null;
  allocation: number | null;
}

export interface PortfolioSummary {
  holdings: Holding[];
  value: number;
  costBasis: number;
  unrealized: number;
  realized: number;
  totalPnl: number;
  totalPnlPercent: number | null;
  /** Open positions with no live price; they are left out of the totals. */
  unpriced: number;
}

/**
 * Average-cost accounting. Returns null if a currency conversion is needed
 * and exchange rates are not available.
 */
export function summarizePortfolio(
  transactions: Transaction[],
  prices: Record<string, number | null | undefined>,
  currency: Currency,
  rates: FiatRates | undefined,
): PortfolioSummary | null {
  const positions = new Map<string, { coin: CoinRef; quantity: number; cost: number; invested: number; realized: number }>();

  for (const tx of sortTransactions(transactions)) {
    const price = convert(tx.price, tx.currency, currency, rates);
    if (price === null) return null;
    const p = positions.get(tx.coin.id) ?? { coin: tx.coin, quantity: 0, cost: 0, invested: 0, realized: 0 };
    if (tx.type === "buy") {
      p.quantity += tx.quantity;
      p.cost += tx.quantity * price;
      p.invested += tx.quantity * price;
    } else {
      const sold = Math.min(tx.quantity, p.quantity);
      const average = p.quantity > 0 ? p.cost / p.quantity : 0;
      p.realized += sold * (price - average);
      p.cost -= sold * average;
      p.quantity -= sold;
    }
    if (p.quantity < EPSILON) {
      p.quantity = 0;
      p.cost = 0;
    }
    positions.set(tx.coin.id, p);
  }

  const holdings: Holding[] = [...positions.values()].map((p) => {
    const price = prices[p.coin.id] ?? null;
    const value = p.quantity === 0 ? 0 : price === null ? null : p.quantity * price;
    const unrealized = value === null ? null : value - p.cost;
    return {
      coin: p.coin,
      quantity: p.quantity,
      costBasis: p.cost,
      averageCost: p.quantity > 0 ? p.cost / p.quantity : 0,
      invested: p.invested,
      realized: p.realized,
      price,
      value,
      unrealized,
      unrealizedPercent: unrealized === null || p.cost === 0 ? null : (unrealized / p.cost) * 100,
      allocation: null,
    };
  });

  const priced = holdings.filter((h) => h.value !== null);
  const value = priced.reduce((sum, h) => sum + (h.value ?? 0), 0);
  const costBasis = priced.reduce((sum, h) => sum + h.costBasis, 0);
  const unrealized = value - costBasis;
  const realized = holdings.reduce((sum, h) => sum + h.realized, 0);
  const invested = priced.reduce((sum, h) => sum + h.invested, 0);
  const totalPnl = unrealized + priced.reduce((sum, h) => sum + h.realized, 0);

  for (const h of holdings) h.allocation = h.value !== null && value > 0 ? (h.value / value) * 100 : null;
  holdings.sort((a, b) => (b.value ?? -1) - (a.value ?? -1));

  return {
    holdings,
    value,
    costBasis,
    unrealized,
    realized,
    totalPnl,
    totalPnlPercent: invested > 0 ? (totalPnl / invested) * 100 : null,
    unpriced: holdings.length - priced.length,
  };
}
