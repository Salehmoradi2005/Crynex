import type { Currency } from "./crypto.ts";

export type TransactionType = "buy" | "sell";

export interface CoinRef {
  id: string;
  name: string;
  symbol: string;
  image: string;
}

export interface Transaction {
  id: string;
  coin: CoinRef;
  type: TransactionType;
  quantity: number;
  /** Price per unit, in `currency`. */
  price: number;
  currency: Currency;
  /** YYYY-MM-DD */
  date: string;
  createdAt: number;
}
