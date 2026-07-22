import { z } from "zod";
import { ok, fail } from "@/lib/api/response";
import { classifyInput } from "@/lib/analysis/classify-input";
import { checkRateLimit } from "@/lib/api/rate-limit";

const bodySchema = z.object({ input: z.string().min(1).max(120) });

export async function POST(request: Request) {
  const limited = await checkRateLimit(request, "classify");
  if (limited) return limited;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("INVALID_BODY", "Expected { input } with a wallet, position, pool or transaction signature.");
  const classification = await classifyInput(parsed.data.input);
  return ok(classification);
}
