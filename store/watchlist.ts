import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WatchlistState {
  ids: string[];
  toggle: (id: string) => void;
}

export const useWatchlist = create<WatchlistState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id].slice(-250) })),
    }),
    {
      name: "ct-watchlist",
      skipHydration: true,
      merge: (persisted, current) => {
        const ids = (persisted as Partial<WatchlistState> | undefined)?.ids;
        return { ...current, ids: Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string") : [] };
      },
    },
  ),
);
