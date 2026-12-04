import { marketData } from "@/lib/api/server";
import { badRequest, respond } from "@/lib/api/server/respond";

export async function GET(request: Request) {
  const term = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (term.length < 2 || term.length > 50) return badRequest("Search needs 2 to 50 characters.");
  return respond(() => marketData.search(term));
}
