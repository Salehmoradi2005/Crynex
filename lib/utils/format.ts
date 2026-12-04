import type { Currency } from "../../types/crypto.ts";

const DASH = "—";
const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

export function formatPrice(value: number | null | undefined, currency: Currency): string {
  if (!isNum(value)) return DASH;
  const abs = Math.abs(value);
  const options: Intl.NumberFormatOptions =
    abs !== 0 && abs < 1
      ? { minimumSignificantDigits: 2, maximumSignificantDigits: 4 }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase(), ...options }).format(value);
}

export function formatCompact(value: number | null | undefined, currency?: Currency): string {
  if (!isNum(value)) return DASH;
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
    ...(currency ? { style: "currency", currency: currency.toUpperCase() } : {}),
  }).format(value);
}

export function formatQuantity(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(value);
}

export function formatPercent(value: number | null | undefined): string {
  if (!isNum(value)) return DASH;
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export function formatDate(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return DASH;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return DASH;
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

export function trendClass(value: number | null | undefined): string {
  if (!isNum(value) || value === 0) return "text-muted";
  return value > 0 ? "text-success" : "text-danger";
}
