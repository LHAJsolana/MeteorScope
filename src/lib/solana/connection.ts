import { Connection } from "@solana/web3.js";
import { env, primaryRpcUrl } from "@/lib/env";

export function getConnection(commitment: "confirmed" | "finalized" = "confirmed", overrideUrl?: string) {
  return new Connection(overrideUrl ?? primaryRpcUrl(), commitment);
}

export function getFallbackConnection(commitment: "confirmed" | "finalized" = "confirmed") {
  if (!env.SOLANA_FALLBACK_RPC_URL) return null;
  return new Connection(env.SOLANA_FALLBACK_RPC_URL, commitment);
}
