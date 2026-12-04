import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CURRENCIES, type Currency } from "@/types/crypto";

export const PREFERENCES_KEY = "ct-preferences";
export const REFRESH_OPTIONS = [0, 60, 120, 300] as const;
export type Theme = "dark" | "light";

interface PreferencesState {
  currency: Currency;
  theme: Theme;
  /** Seconds; 0 turns auto-refresh off. */
  refreshSeconds: number;
  pageSize: number;
  setCurrency: (currency: Currency) => void;
  toggleTheme: () => void;
  setRefreshSeconds: (seconds: number) => void;
  setPageSize: (size: number) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      currency: "usd",
      theme: "dark",
      refreshSeconds: 120,
      pageSize: 25,
      setCurrency: (currency) => set({ currency }),
      toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setRefreshSeconds: (refreshSeconds) => set({ refreshSeconds }),
      setPageSize: (pageSize) => set({ pageSize }),
    }),
    {
      name: PREFERENCES_KEY,
      skipHydration: true,
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<PreferencesState>;
        return {
          ...current,
          currency: CURRENCIES.find((c) => c === saved.currency) ?? current.currency,
          theme: saved.theme === "light" ? "light" : "dark",
          refreshSeconds: REFRESH_OPTIONS.find((o) => o === saved.refreshSeconds) ?? current.refreshSeconds,
          pageSize: [10, 25, 50].find((n) => n === saved.pageSize) ?? current.pageSize,
        };
      },
    },
  ),
);
