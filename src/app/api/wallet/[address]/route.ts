import { ok, fail } from "@/lib/api/response";
import { analyzeWallet } from "@/lib/meteora/analysis";
import { parsePublicKey } from "@/lib/solana/validation";
import { checkRateLimit } from "@/lib/api/rate-limit";

export async function GET(request: Request, { params }: { params: Promise<{ address: string }> }) {
  const limited = await checkRateLimit(request, "wallet");
  if (limited) return limited;
  const { address } = await params;
  if (!parsePublicKey(address)) return fail("INVALID_ADDRESS", "Invalid Solana public key.");
  try {
    const data = await analyzeWallet(address);
    return ok(data, { provenance: data.provenance });
  } catch (error) {
    return fail("WALLET_ANALYSIS_FAILED", "Unable to analyze wallet positions.", 502, true, error);
  }
}
