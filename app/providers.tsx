"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { useHydration } from "@/store/hydration";
import { usePortfolio } from "@/store/portfolio";
import { PREFERENCES_KEY, usePreferences } from "@/store/preferences";
import { useWatchlist } from "@/store/watchlist";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            refetchOnWindowFocus: false,
            // Retrying a rate limit or a bad request only makes things worse.
            retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 1,
          },
        },
      }),
  );
  const theme = usePreferences((s) => s.theme);
  const ready = useHydration((s) => s.ready);

  useEffect(() => {
    const stores = [usePreferences, useWatchlist, usePortfolio];
    Promise.all(stores.map((store) => store.persist.rehydrate())).then(() => useHydration.setState({ ready: true }));

    // Keep several open tabs in step.
    const sync = (event: StorageEvent) => {
      if (event.key === PREFERENCES_KEY) void usePreferences.persist.rehydrate();
      if (event.key === "ct-watchlist") void useWatchlist.persist.rehydrate();
      if (event.key === "ct-portfolio") void usePortfolio.persist.rehydrate();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    root.dataset.theme = theme;
  }, [theme, ready]);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
