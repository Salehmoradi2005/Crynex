import { marketData } from "@/lib/api/server";
import { respond } from "@/lib/api/server/respond";

export const dynamic = "force-dynamic";

export async function GET() {
  return respond(() => marketData.getRates());
}
