import { ok, fail } from "@/lib/api/response";
import { analyzeTransaction } from "@/lib/solana/transactions";
import { isLikelyTransactionSignature } from "@/lib/solana/validation";
import { checkRateLimit } from "@/lib/api/rate-limit";

export async function GET(request: Request, { params }: { params: Promise<{ signature: string }> }) {
  const limited = await checkRateLimit(request, "transaction");
  if (limited) return limited;
  const { signature } = await params;
  if (!isLikelyTransactionSignature(signature)) return fail("INVALID_SIGNATURE", "Invalid Solana transaction signature.");
  try {
    const data = await analyzeTransaction(signature);
    return ok(data, { provenance: data.provenance });
  } catch (error) {
    return fail("TX_ANALYSIS_FAILED", "Unable to analyze transaction.", 502, true, error);
  }
}
