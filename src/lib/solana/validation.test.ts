import { describe, expect, it } from "vitest";
import { isLikelyTransactionSignature, parsePublicKey, truncateAddress } from "@/lib/solana/validation";

describe("solana validation", () => {
  it("validates public keys without length-only classification", () => {
    expect(parsePublicKey("11111111111111111111111111111111")?.toBase58()).toBe("11111111111111111111111111111111");
    expect(parsePublicKey("not a key")).toBeNull();
  });

  it("validates signature shape", () => {
    expect(isLikelyTransactionSignature("x")).toBe(false);
    expect(isLikelyTransactionSignature("1".repeat(88))).toBe(true);
    expect(isLikelyTransactionSignature("0".repeat(88))).toBe(false);
  });

  it("truncates display values", () => {
    expect(truncateAddress("abcdef123456", 3)).toBe("abc...456");
  });
});
