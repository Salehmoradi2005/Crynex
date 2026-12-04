import type { ApiEnvelope, ChartRange, CoinDetail, Currency, FiatRates, GlobalStats, MarketCoin, PricePoint, SearchResult } from "@/types/crypto";

export class ApiError extends Error {
  status: number;
  retryAfter: number | null;

  constructor(message: string, status: number, retryAfter: number | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function get<T>(path: string, signal?: AbortSignal): Promise<ApiEnvelope<T>> {
  const response = await fetch(path, { signal });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    const retryAfter = Number(response.headers.get("retry-after")) || null;
    throw new ApiError(body?.error ?? "Request failed.", response.status, retryAfter);
  }
  return (await response.json()) as ApiEnvelope<T>;
}

export const api = {
  markets: (currency: Currency, ids?: string[], signal?: AbortSignal) => {
    const params = new URLSearchParams({ currency });
    if (ids) params.set("ids", ids.join(","));
    return get<MarketCoin[]>(`/api/markets?${params}`, signal);
  },
  global: (currency: Currency, signal?: AbortSignal) => get<GlobalStats>(`/api/global?currency=${currency}`, signal),
  coin: (id: string, currency: Currency, signal?: AbortSignal) =>
    get<CoinDetail>(`/api/coins/${encodeURIComponent(id)}?currency=${currency}`, signal),
  chart: (id: string, currency: Currency, range: ChartRange, signal?: AbortSignal) =>
    get<PricePoint[]>(`/api/coins/${encodeURIComponent(id)}/chart?currency=${currency}&days=${range}`, signal),
  search: (term: string, signal?: AbortSignal) => get<SearchResult[]>(`/api/search?q=${encodeURIComponent(term)}`, signal),
  rates: (signal?: AbortSignal) => get<FiatRates>("/api/rates", signal),
};
