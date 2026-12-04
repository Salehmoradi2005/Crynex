import { marketData } from "@/lib/api/server";
import { badRequest, isCoinId, readCurrency, respond } from "@/lib/api/server/respond";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const currency = readCurrency(url);
  if (!currency) return badRequest("Unsupported currency.");
  const raw = url.searchParams.get("ids");
  const ids = raw === null ? undefined : raw.split(",").filter(Boolean);
  if (ids && (ids.length === 0 || ids.length > 250 || !ids.every(isCoinId))) return badRequest("Invalid coin ids.");
  return respond(() => marketData.getMarkets(currency, ids));
}
