import { create } from "zustand";
import { persist } from "zustand/middleware";
import { findOversell } from "@/lib/utils/portfolio";
import { isTransaction } from "@/lib/utils/validate";
import type { Transaction } from "@/types/portfolio";

interface PortfolioState {
  transactions: Transaction[];
  /** Both return an error message, or null on success. */
  add: (tx: Omit<Transaction, "id" | "createdAt">) => string | null;
  remove: (id: string) => string | null;
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const usePortfolio = create<PortfolioState>()(
  persist(
    (set, get) => ({
      transactions: [],
      add: (tx) => {
        const next = [...get().transactions, { ...tx, id: newId(), createdAt: Date.now() }];
        if (findOversell(next)) return `You can't sell more ${tx.coin.symbol.toUpperCase()} than you held on that date.`;
        set({ transactions: next });
        return null;
      },
      remove: (id) => {
        const next = get().transactions.filter((t) => t.id !== id);
        if (findOversell(next)) return "Delete the later sell first: it depends on this purchase.";
        set({ transactions: next });
        return null;
      },
    }),
    {
      name: "ct-portfolio",
      skipHydration: true,
      merge: (persisted, current) => {
        const list = (persisted as Partial<PortfolioState> | undefined)?.transactions;
        return { ...current, transactions: Array.isArray(list) ? list.filter(isTransaction) : [] };
      },
    },
  ),
);
