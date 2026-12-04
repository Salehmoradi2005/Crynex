import { marketData } from "@/lib/api/server";
import { badRequest, isCoinId, readCurrency, respond } from "@/lib/api/server/respond";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const currency = readCurrency(new URL(request.url));
  if (!currency || !isCoinId(id)) return badRequest("Invalid request.");
  return respond(() => marketData.getCoin(id, currency));
}
