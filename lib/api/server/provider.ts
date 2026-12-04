import type { ChartRange, CoinDetail, Currency, FiatRates, GlobalStats, MarketCoin, PricePoint, SearchResult } from "@/types/crypto";
import type { Cached } from "./cache";

/** Implement this interface to add another market data source. */
export interface MarketDataProvider {
  getMarkets(currency: Currency, ids?: string[]): Promise<Cached<MarketCoin[]>>;
  getGlobal(currency: Currency): Promise<Cached<GlobalStats>>;
  getCoin(id: string, currency: Currency): Promise<Cached<CoinDetail>>;
  getChart(id: string, currency: Currency, range: ChartRange): Promise<Cached<PricePoint[]>>;
  search(query: string): Promise<Cached<SearchResult[]>>;
  getRates(): Promise<Cached<FiatRates>>;
}
