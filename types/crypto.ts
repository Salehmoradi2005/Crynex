export const CURRENCIES = ["usd", "eur", "gbp"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const CHART_RANGES = ["1", "7", "30", "90", "365", "max"] as const;
export type ChartRange = (typeof CHART_RANGES)[number];

export interface MarketCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  rank: number | null;
  price: number | null;
  change24h: number | null;
  change7d: number | null;
  marketCap: number | null;
  volume24h: number | null;
  circulatingSupply: number | null;
  sparkline: number[];
}

export interface GlobalStats {
  totalMarketCap: number | null;
  totalVolume: number | null;
  btcDominance: number | null;
  marketCapChange24h: number | null;
  activeCoins: number | null;
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  image: string;
  rank: number | null;
  description: string;
  homepage: string | null;
  price: number | null;
  high24h: number | null;
  low24h: number | null;
  marketCap: number | null;
  volume24h: number | null;
  ath: number | null;
  athDate: string | null;
  athChange: number | null;
  atl: number | null;
  atlDate: string | null;
  atlChange: number | null;
  circulatingSupply: number | null;
  totalSupply: number | null;
  maxSupply: number | null;
  change24h: number | null;
  change7d: number | null;
  change30d: number | null;
  change1y: number | null;
  allTimeHistory: boolean;
}

export interface PricePoint {
  time: number;
  price: number;
}

export interface SearchResult {
  id: string;
  name: string;
  symbol: string;
  image: string;
  rank: number | null;
}

/** Units of each fiat currency per 1 BTC; used to convert between fiats. */
export type FiatRates = Record<Currency, number>;

export interface ApiEnvelope<T> {
  data: T;
  fetchedAt: number;
  /** True when the provider failed and an older cached copy is being served. */
  stale: boolean;
}
