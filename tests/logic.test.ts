import assert from "node:assert/strict";
import { test } from "node:test";
import { createCache, UpstreamError } from "../lib/api/server/cache.ts";
import { filterCoins, pageNumbers, sortCoins } from "../lib/utils/market.ts";
import { findOversell, summarizePortfolio } from "../lib/utils/portfolio.ts";
import { downsample } from "../lib/utils/series.ts";
import { isTransaction } from "../lib/utils/validate.ts";
import type { MarketCoin } from "../types/crypto.ts";
import type { Transaction } from "../types/portfolio.ts";

const btc = { id: "bitcoin", name: "Bitcoin", symbol: "btc", image: "" };
let n = 0;
const tx = (type: "buy" | "sell", quantity: number, price: number, date: string, extra: Partial<Transaction> = {}): Transaction =>
  ({ id: String(++n), coin: btc, type, quantity, price, currency: "usd", date, createdAt: n, ...extra });

test("average cost, realized and unrealized profit", () => {
  const s = summarizePortfolio([tx("buy", 1, 100, "2026-01-01"), tx("buy", 1, 200, "2026-01-02"), tx("sell", 1, 300, "2026-01-03")], { bitcoin: 250 }, "usd", undefined);
  assert.ok(s);
  assert.equal(s.holdings[0].quantity, 1);
  assert.equal(s.holdings[0].averageCost, 150);
  assert.equal(s.realized, 150);
  assert.equal(s.unrealized, 100);
  assert.equal(s.totalPnl, 250);
  assert.equal(s.holdings[0].allocation, 100);
});

test("currency conversion needs rates", () => {
  const list = [tx("buy", 1, 100, "2026-01-01")];
  assert.equal(summarizePortfolio(list, { bitcoin: 90 }, "eur", undefined), null);
  const s = summarizePortfolio(list, { bitcoin: 90 }, "eur", { usd: 100, eur: 90, gbp: 80 });
  assert.equal(s?.costBasis, 90);
  assert.equal(s?.totalPnl, 0);
});

test("missing prices are excluded from totals", () => {
  const s = summarizePortfolio([tx("buy", 1, 100, "2026-01-01")], {}, "usd", undefined);
  assert.equal(s?.unpriced, 1);
  assert.equal(s?.value, 0);
  assert.equal(s?.totalPnl, 0);
});

test("oversell detection is chronological", () => {
  assert.ok(findOversell([tx("sell", 1, 1, "2026-01-01"), tx("buy", 1, 1, "2026-01-02")]));
  assert.equal(findOversell([tx("sell", 1, 1, "2026-01-01"), tx("buy", 1, 1, "2026-01-01")]), null);
  assert.equal(findOversell([tx("buy", 0.1, 1, "2026-01-01"), tx("buy", 0.2, 1, "2026-01-01"), tx("sell", 0.3, 1, "2026-01-02")]), null);
});

test("stored transactions are validated", () => {
  assert.ok(isTransaction(tx("buy", 1, 1, "2026-01-01")));
  assert.equal(isTransaction({ ...tx("buy", 1, 1, "2026-01-01"), quantity: -1 }), false);
  assert.equal(isTransaction(null), false);
});

test("filter, sort and paginate", () => {
  const coin = (name: string, price: number | null) => ({ name, symbol: name.slice(0, 3), price }) as MarketCoin;
  const list = [coin("Alpha", 1), coin("Beta", null), coin("Gamma", 3)];
  assert.deepEqual(sortCoins(list, "price", "ascending").map((c) => c.name), ["Alpha", "Gamma", "Beta"]);
  assert.deepEqual(sortCoins(list, "price", "descending").map((c) => c.name), ["Gamma", "Alpha", "Beta"]);
  assert.equal(filterCoins(list, "GAM").length, 1);
  assert.deepEqual(pageNumbers(5, 10), [1, "gap", 4, 5, 6, "gap", 10]);
  assert.deepEqual(pageNumbers(1, 1), [1]);
});

test("downsample keeps the endpoints", () => {
  const out = downsample(Array.from({ length: 100 }, (_, i) => i), 10);
  assert.equal(out.length, 10);
  assert.equal(out[0], 0);
  assert.equal(out[9], 99);
});

test("cache: TTL, de-duplication, stale on rate limit, cooldown", async () => {
  let clock = 0;
  let calls = 0;
  const cached = createCache(() => clock);
  const ok = async () => ++calls;
  const [a, b] = await Promise.all([cached("k", 10, ok), cached("k", 10, ok)]);
  assert.equal(a.value, 1);
  assert.equal(b.value, 1);
  assert.equal((await cached("k", 10, ok)).value, 1);
  clock = 20;
  const limited = await cached("k", 10, async () => { throw new UpstreamError("slow down", 429, 30); });
  assert.deepEqual([limited.value, limited.stale], [1, true]);
  await assert.rejects(cached("other", 10, ok), { status: 429 });
  assert.equal(calls, 1);
  clock = 40_000;
  assert.equal((await cached("k", 10, ok)).value, 2);
});

test("cache: client errors are not masked by stale data", async () => {
  let clock = 0;
  const cached = createCache(() => clock);
  await cached("k", 10, async () => 1);
  clock = 20;
  await assert.rejects(cached("k", 10, async () => { throw new UpstreamError("gone", 404); }), { status: 404 });
});
