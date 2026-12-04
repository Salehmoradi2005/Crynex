import { marketData } from "@/lib/api/server";
import { badRequest, isCoinId, readCurrency, respond } from "@/lib/api/server/respond";
import { CHART_RANGES } from "@/types/crypto";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(request.url);
  const currency = readCurrency(url);
  const range = CHART_RANGES.find((r) => r === (url.searchParams.get("days") ?? "7"));
  if (!currency || !range || !isCoinId(id)) return badRequest("Invalid request.");
  return respond(() => marketData.getChart(id, currency, range));
}
