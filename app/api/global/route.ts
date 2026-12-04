import { marketData } from "@/lib/api/server";
import { badRequest, readCurrency, respond } from "@/lib/api/server/respond";

export async function GET(request: Request) {
  const currency = readCurrency(new URL(request.url));
  if (!currency) return badRequest("Unsupported currency.");
  return respond(() => marketData.getGlobal(currency));
}
