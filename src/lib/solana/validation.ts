import { PublicKey } from "@solana/web3.js";

const base58Pattern = /^[1-9A-HJ-NP-Za-km-z]+$/;

export function parsePublicKey(value: string): PublicKey | null {
  try {
    const key = new PublicKey(value.trim());
    return PublicKey.isOnCurve(key.toBytes()) || key.toBytes().length === 32 ? key : null;
  } catch {
    return null;
  }
}

export function isLikelyTransactionSignature(value: string) {
  const trimmed = value.trim();
  return trimmed.length >= 64 && trimmed.length <= 88 && base58Pattern.test(trimmed);
}

export function truncateAddress(value: string, chars = 5) {
  if (value.length <= chars * 2 + 3) return value;
  return `${value.slice(0, chars)}...${value.slice(-chars)}`;
}
