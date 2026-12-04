import "server-only";
import { downsample } from "@/lib/utils/series";
import type { ChartRange, Currency, MarketCoin } from "@/types/crypto";
import { createCache, UpstreamError, type Cached } from "./cache";
import type { MarketDataProvider } from "./provider";

const apiKey = process.env.COINGECKO_API_KEY?.trim();
const isPro = Boolean(apiKey) && process.env.COINGECKO_PLAN === "pro";
const BASE_URL = isPro ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";

const cached = createCache();

async function request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(BASE_URL + path);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);

  const headers: Record<string, string> = { accept: "application/json" };
  if (apiKey) headers[isPro ? "x-cg-pro-api-key" : "x-cg-demo-api-key"] = apiKey;

  let response: Response;
  try {
    response = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(12_000) });
  } catch {
    throw new UpstreamError("Could not reach the data provider.", 502);
  }
  if (response.status === 429) {
    const retryAfter = Number(response.headers.get("retry-after"));
    throw new UpstreamError("Rate limited by the data provider.", 429, retryAfter > 0 ? retryAfter : 60);
  }
  if (response.status === 404) throw new UpstreamError("Not found.", 404);
  if (!response.ok) throw new UpstreamError(`Data provider error (${response.status}).`, response.status);
  return (await response.json()) as T;
}

function query<T>(ttlSeconds: number, path: string, params: Record<string, string> = {}): Promise<Cached<T>> {
  const key = `${path}?${new URLSearchParams(params).toString()}`;
  return cached(key, ttlSeconds * 1000, () => request<T>(path, params));
}

function map<T, U>(result: Cached<T>, transform: (value: T) => U): Cached<U> {
  return { ...result, value: transform(result.value) };
}

type Num = number | null | undefined;
type PerCurrency<T = number> = Partial<Record<string, T>>;
const num = (value: Num): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

interface RawMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  market_cap_rank: Num;
  current_price: Num;
  market_cap: Num;
  total_volume: Num;
  circulating_supply: Num;
  price_change_percentage_24h_in_currency?: Num;
  price_change_percentage_7d_in_currency?: Num;
  sparkline_in_7d?: { price?: number[] };
}

interface RawGlobal {
  data: {
    active_cryptocurrencies?: number;
    total_market_cap?: PerCurrency;
    total_volume?: PerCurrency;
    market_cap_percentage?: PerCurrency;
    market_cap_change_percentage_24h_usd?: number;
  };
}

interface RawCoin {
  id: string;
  symbol: string;
  name: string;
  image?: { large?: string };
  market_cap_rank: Num;
  description?: { en?: string };
  links?: { homepage?: string[] };
  market_data?: {
    current_price?: PerCurrency;
    high_24h?: PerCurrency;
    low_24h?: PerCurrency;
    market_cap?: PerCurrency;
    total_volume?: PerCurrency;
    ath?: PerCurrency;
    ath_date?: PerCurrency<string>;
    ath_change_percentage?: PerCurrency;
    atl?: PerCurrency;
    atl_date?: PerCurrency<string>;
    atl_change_percentage?: PerCurrency;
    circulating_supply?: Num;
    total_supply?: Num;
    max_supply?: Num;
    price_change_percentage_24h_in_currency?: PerCurrency;
    price_change_percentage_7d_in_currency?: PerCurrency;
    price_change_percentage_30d_in_currency?: PerCurrency;
    price_change_percentage_1y_in_currency?: PerCurrency;
  };
}

function toMarketCoin(raw: RawMarket): MarketCoin {
  return {
    id: raw.id,
    symbol: raw.symbol,
    name: raw.name,
    image: raw.image,
    rank: num(raw.market_cap_rank),
    price: num(raw.current_price),
    change24h: num(raw.price_change_percentage_24h_in_currency),
    change7d: num(raw.price_change_percentage_7d_in_currency),
    marketCap: num(raw.market_cap),
    volume24h: num(raw.total_volume),
    circulatingSupply: num(raw.circulating_supply),
    sparkline: downsample(raw.sparkline_in_7d?.price ?? [], 42),
  };
}

const plainText = (html: string) => html.replace(/<[^>]*>/g, "").trim();
const httpUrl = (value: string | undefined) => (value && /^https?:\/\//i.test(value) ? value : null);

const CHART_TTL: Record<ChartRange, number> = { "1": 120, "7": 300, "30": 900, "90": 900, "365": 3600, max: 3600 };

export const coingecko: MarketDataProvider = {
  async getMarkets(currency: Currency, ids?: string[]) {
    const params: Record<string, string> = {
      vs_currency: currency,
      order: "market_cap_desc",
      per_page: "250",
      page: "1",
      sparkline: "true",
      price_change_percentage: "24h,7d",
    };
    if (ids) params.ids = [...ids].sort().join(",");
    return map(await query<RawMarket[]>(60, "/coins/markets", params), (list) => list.map(toMarketCoin));
  },

  async getGlobal(currency) {
    return map(await query<RawGlobal>(120, "/global"), ({ data }) => ({
      totalMarketCap: num(data.total_market_cap?.[currency]),
      totalVolume: num(data.total_volume?.[currency]),
      btcDominance: num(data.market_cap_percentage?.btc),
      marketCapChange24h: num(data.market_cap_change_percentage_24h_usd),
      activeCoins: num(data.active_cryptocurrencies),
    }));
  },

  async getCoin(id, currency) {
    const result = await query<RawCoin>(120, `/coins/${encodeURIComponent(id)}`, {
      localization: "false",
      tickers: "false",
      community_data: "false",
      developer_data: "false",
    });
    return map(result, (raw) => {
      const m = raw.market_data ?? {};
      return {
        id: raw.id,
        symbol: raw.symbol,
        name: raw.name,
        image: raw.image?.large ?? "",
        rank: num(raw.market_cap_rank),
        description: plainText(raw.description?.en ?? ""),
        homepage: httpUrl(raw.links?.homepage?.[0]),
        price: num(m.current_price?.[currency]),
        high24h: num(m.high_24h?.[currency]),
        low24h: num(m.low_24h?.[currency]),
        marketCap: num(m.market_cap?.[currency]),
        volume24h: num(m.total_volume?.[currency]),
        ath: num(m.ath?.[currency]),
        athDate: m.ath_date?.[currency] ?? null,
        athChange: num(m.ath_change_percentage?.[currency]),
        atl: num(m.atl?.[currency]),
        atlDate: m.atl_date?.[currency] ?? null,
        atlChange: num(m.atl_change_percentage?.[currency]),
        circulatingSupply: num(m.circulating_supply),
        totalSupply: num(m.total_supply),
        maxSupply: num(m.max_supply),
        change24h: num(m.price_change_percentage_24h_in_currency?.[currency]),
        change7d: num(m.price_change_percentage_7d_in_currency?.[currency]),
        change30d: num(m.price_change_percentage_30d_in_currency?.[currency]),
        change1y: num(m.price_change_percentage_1y_in_currency?.[currency]),
        allTimeHistory: isPro,
      };
    });
  },

  async getChart(id, currency, range) {
    if (range === "max" && !isPro) {
      throw new UpstreamError("All-time history needs a paid CoinGecko plan.", 403);
    }
    const result = await query<{ prices?: [number, number][] }>(
      CHART_TTL[range],
      `/coins/${encodeURIComponent(id)}/market_chart`,
      { vs_currency: currency, days: range },
    );
    return map(result, (raw) => downsample(raw.prices ?? [], 400).map(([time, price]) => ({ time, price })));
  },

  async search(term) {
    const result = await query<{ coins?: { id: string; name: string; symbol: string; large: string; market_cap_rank: Num }[] }>(
      600,
      "/search",
      { query: term.toLowerCase() },
    );
    return map(result, (raw) =>
      (raw.coins ?? []).slice(0, 12).map((c) => ({
        id: c.id,
        name: c.name,
        symbol: c.symbol,
        image: c.large,
        rank: num(c.market_cap_rank),
      })),
    );
  },

  async getRates() {
    const result = await query<{ rates: Record<string, { value: number }> }>(900, "/exchange_rates");
    return map(result, ({ rates }) => {
      const { usd, eur, gbp } = rates;
      if (!usd?.value || !eur?.value || !gbp?.value) throw new UpstreamError("Exchange rates unavailable.", 502);
      return { usd: usd.value, eur: eur.value, gbp: gbp.value };
    });
  },
};
