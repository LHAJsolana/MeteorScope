import { NATIVE_MINT, TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID, unpackMint } from "@solana/spl-token";
import type { PublicKey } from "@solana/web3.js";
import { baseProvenance } from "@/lib/api/response";
import { getConnection } from "@/lib/solana/connection";
import { truncateAddress } from "@/lib/solana/validation";
import { getCached, setCached } from "@/lib/utils/cache";

export type TokenProgramKind = "SPL_TOKEN" | "TOKEN_2022" | "UNKNOWN";

export interface TokenMetadata {
  mint: string;
  decimals: number | null;
  program: TokenProgramKind;
  symbol: string;
  name: string;
  isWrappedSol: boolean;
  metadataSource: "mint-account" | "well-known" | "fallback" | "unavailable";
  retrievedAt: string;
}

export interface NormalizedTokenAmount {
  mint: string;
  raw: string;
  decimals: number | null;
  amount: string | null;
  display: string;
  symbol: string;
  tokenProgram: TokenProgramKind;
  source: string;
}

const wellKnown = new Map<string, { symbol: string; name: string }>([
  [NATIVE_MINT.toBase58(), { symbol: "WSOL", name: "Wrapped SOL" }],
  ["So11111111111111111111111111111111111111112", { symbol: "WSOL", name: "Wrapped SOL" }],
  ["EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", { symbol: "USDC", name: "USD Coin" }],
  ["Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", { symbol: "USDT", name: "Tether USD" }]
]);

export async function getTokenMetadata(mint: PublicKey): Promise<TokenMetadata> {
  const key = `mint:${mint.toBase58()}`;
  const cached = getCached<TokenMetadata>(key);
  if (cached) return cached.value;

  const retrievedAt = new Date().toISOString();
  const known = wellKnown.get(mint.toBase58());
  try {
    const account = await getConnection().getAccountInfo(mint, "confirmed");
    if (!account) {
      return setCached(key, fallbackMetadata(mint.toBase58(), retrievedAt, known, "unavailable"), 10 * 60_000).value;
    }
    const program = account.owner.equals(TOKEN_PROGRAM_ID) ? "SPL_TOKEN" : account.owner.equals(TOKEN_2022_PROGRAM_ID) ? "TOKEN_2022" : "UNKNOWN";
    const parsed = program === "UNKNOWN" ? null : unpackMint(mint, account, account.owner);
    const metadata: TokenMetadata = {
      mint: mint.toBase58(),
      decimals: parsed?.decimals ?? null,
      program,
      symbol: sanitizeText(known?.symbol ?? truncateAddress(mint.toBase58(), 4)),
      name: sanitizeText(known?.name ?? `Token ${truncateAddress(mint.toBase58(), 4)}`),
      isWrappedSol: mint.equals(NATIVE_MINT) || mint.toBase58() === "So11111111111111111111111111111111111111112",
      metadataSource: known ? "well-known" : "mint-account",
      retrievedAt
    };
    return setCached(key, metadata, 30 * 60_000).value;
  } catch {
    return setCached(key, fallbackMetadata(mint.toBase58(), retrievedAt, known, "fallback"), 5 * 60_000).value;
  }
}

export function normalizeTokenAmount(raw: string, token: TokenMetadata): NormalizedTokenAmount {
  const amount = token.decimals === null ? null : formatRawAmount(raw, token.decimals);
  return {
    mint: token.mint,
    raw,
    decimals: token.decimals,
    amount,
    display: amount === null ? `${raw} raw ${token.symbol}` : `${amount} ${token.symbol}`,
    symbol: token.symbol,
    tokenProgram: token.program,
    source: "Mint decimals plus SDK raw integer amount"
  };
}

export function formatRawAmount(raw: string, decimals: number) {
  const negative = raw.startsWith("-");
  const digits = negative ? raw.slice(1) : raw;
  if (!/^\d+$/.test(digits)) return null;
  if (decimals === 0) return `${negative ? "-" : ""}${digits}`;
  const padded = digits.padStart(decimals + 1, "0");
  const whole = padded.slice(0, -decimals);
  const fractional = padded.slice(-decimals).replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fractional ? `.${fractional}` : ""}`;
}

export function amountDifference(postRaw: string, preRaw: string) {
  return (BigInt(postRaw) - BigInt(preRaw)).toString();
}

export function tokenMetadataProvenance(tokens: TokenMetadata[]) {
  return baseProvenance({
    source: `Mint account metadata for ${tokens.length} token(s)`,
    retrievedAt: new Date(Math.max(...tokens.map((token) => Date.parse(token.retrievedAt)))).toISOString(),
    valueKind: "mixed"
  });
}

function fallbackMetadata(mint: string, retrievedAt: string, known?: { symbol: string; name: string }, source: TokenMetadata["metadataSource"] = "fallback"): TokenMetadata {
  return {
    mint,
    decimals: null,
    program: "UNKNOWN",
    symbol: sanitizeText(known?.symbol ?? truncateAddress(mint, 4)),
    name: sanitizeText(known?.name ?? `Token ${truncateAddress(mint, 4)}`),
    isWrappedSol: mint === NATIVE_MINT.toBase58() || mint === "So11111111111111111111111111111111111111112",
    metadataSource: source,
    retrievedAt
  };
}

function sanitizeText(value: string) {
  return value.replace(/[<>"'`]/g, "").slice(0, 80);
}
