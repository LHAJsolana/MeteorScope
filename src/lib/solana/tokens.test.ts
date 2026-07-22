import { describe, expect, it } from "vitest";
import { NATIVE_MINT } from "@solana/spl-token";
import { amountDifference, formatRawAmount, normalizeTokenAmount, type TokenMetadata } from "@/lib/solana/tokens";

const token = (partial: Partial<TokenMetadata> = {}): TokenMetadata => ({
  mint: partial.mint ?? "TokenMint111111111111111111111111111111111",
  decimals: Object.hasOwn(partial, "decimals") ? (partial.decimals ?? null) : 6,
  program: partial.program ?? "SPL_TOKEN",
  symbol: partial.symbol ?? "TOK",
  name: partial.name ?? "Token",
  isWrappedSol: partial.isWrappedSol ?? false,
  metadataSource: partial.metadataSource ?? "mint-account",
  retrievedAt: partial.retrievedAt ?? "2026-07-22T00:00:00.000Z"
});

describe("token normalization", () => {
  it("formats zero balances", () => {
    expect(formatRawAmount("0", 6)).toBe("0");
  });

  it("formats unusual decimals without floating point", () => {
    expect(formatRawAmount("123456789", 2)).toBe("1234567.89");
    expect(formatRawAmount("123456789", 12)).toBe("0.000123456789");
  });

  it("formats huge raw balances exactly", () => {
    expect(formatRawAmount("123456789012345678901234567890", 9)).toBe("123456789012345678901.23456789");
  });

  it("handles zero-decimal tokens", () => {
    expect(formatRawAmount("999", 0)).toBe("999");
  });

  it("rejects malformed raw strings", () => {
    expect(formatRawAmount("12.3", 6)).toBeNull();
  });

  it("normalizes display values", () => {
    expect(normalizeTokenAmount("1234000", token()).display).toBe("1.234 TOK");
  });

  it("preserves raw when decimals are missing", () => {
    expect(normalizeTokenAmount("123", token({ decimals: null })).display).toBe("123 raw TOK");
  });

  it("tracks Token-2022 program kind", () => {
    expect(normalizeTokenAmount("1", token({ program: "TOKEN_2022" })).tokenProgram).toBe("TOKEN_2022");
  });

  it("marks wrapped SOL metadata", () => {
    expect(token({ mint: NATIVE_MINT.toBase58(), symbol: "WSOL", isWrappedSol: true }).isWrappedSol).toBe(true);
  });

  it("computes raw token deltas exactly", () => {
    expect(amountDifference("100000000000000000001", "99999999999999999999")).toBe("2");
  });
});
