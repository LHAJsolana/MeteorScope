import { ok, fail } from "@/lib/api/response";
import { analyzePosition } from "@/lib/meteora/analysis";
import { parsePublicKey } from "@/lib/solana/validation";
import { checkRateLimit } from "@/lib/api/rate-limit";

export async function GET(request: Request, { params }: { params: Promise<{ address: string }> }) {
  const limited = await checkRateLimit(request, "position");
  if (limited) return limited;
  const { address } = await params;
  if (!parsePublicKey(address)) return fail("INVALID_ADDRESS", "Invalid Solana public key.");
  try {
    const data = await analyzePosition(address);
    return ok(data, { provenance: data.provenance });
  } catch (error) {
    return fail("POSITION_ANALYSIS_FAILED", "Unable to analyze position.", 502, true, error);
  }
}
