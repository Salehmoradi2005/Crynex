import { CURRENCIES } from "../../types/crypto.ts";
import type { Transaction } from "../../types/portfolio.ts";

/** Guards against hand-edited or outdated LocalStorage data. */
export function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Partial<Transaction>;
  return (
    typeof t.id === "string" &&
    typeof t.coin?.id === "string" &&
    typeof t.coin.name === "string" &&
    typeof t.coin.symbol === "string" &&
    typeof t.coin.image === "string" &&
    (t.type === "buy" || t.type === "sell") &&
    typeof t.quantity === "number" && Number.isFinite(t.quantity) && t.quantity > 0 &&
    typeof t.price === "number" && Number.isFinite(t.price) && t.price >= 0 &&
    CURRENCIES.some((c) => c === t.currency) &&
    typeof t.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
    typeof t.createdAt === "number"
  );
}
