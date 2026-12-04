"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { useHydration } from "@/store/hydration";
import { usePreferences } from "@/store/preferences";
import type { ChartRange } from "@/types/crypto";

/** Currency and refresh interval, held back until saved preferences load. */
function useQuerySettings() {
  const ready = useHydration((s) => s.ready);
  const currency = usePreferences((s) => s.currency);
  const seconds = usePreferences((s) => s.refreshSeconds);
  return { ready, currency, refetchInterval: seconds ? seconds * 1000 : (false as const) };
}

export function useMarkets() {
  const { ready, currency, refetchInterval } = useQuerySettings();
  return useQuery({
    queryKey: ["markets", currency],
    queryFn: ({ signal }) => api.markets(currency, undefined, signal),
    enabled: ready,
    refetchInterval,
  });
}

export function useCoinsByIds(ids: string[]) {
  const { ready, currency, refetchInterval } = useQuerySettings();
  const sorted = [...ids].sort();
  return useQuery({
    queryKey: ["markets", currency, sorted],
    queryFn: ({ signal }) => api.markets(currency, sorted, signal),
    enabled: ready && sorted.length > 0,
    refetchInterval,
    // Keep rows on screen while the id list changes, but never across currencies.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === currency ? previous : undefined),
  });
}

export function useGlobal() {
  const { ready, currency, refetchInterval } = useQuerySettings();
  return useQuery({
    queryKey: ["global", currency],
    queryFn: ({ signal }) => api.global(currency, signal),
    enabled: ready,
    refetchInterval,
  });
}

export function useCoin(id: string) {
  const { ready, currency, refetchInterval } = useQuerySettings();
  return useQuery({
    queryKey: ["coin", id, currency],
    queryFn: ({ signal }) => api.coin(id, currency, signal),
    enabled: ready,
    refetchInterval,
  });
}

export function useChart(id: string, range: ChartRange) {
  const { ready, currency } = useQuerySettings();
  return useQuery({
    queryKey: ["chart", id, currency, range],
    queryFn: ({ signal }) => api.chart(id, currency, range, signal),
    enabled: ready,
    staleTime: 5 * 60_000,
  });
}

export function useSearch(term: string) {
  return useQuery({
    queryKey: ["search", term.toLowerCase()],
    queryFn: ({ signal }) => api.search(term, signal),
    enabled: term.length >= 2,
    staleTime: 10 * 60_000,
    placeholderData: keepPreviousData,
  });
}

export function useRates(enabled: boolean) {
  return useQuery({
    queryKey: ["rates"],
    queryFn: ({ signal }) => api.rates(signal),
    enabled,
    staleTime: 15 * 60_000,
  });
}
