import { describe, expect, it } from "vitest";
import { healthForState, scenarioTargetBin, buildScenarios, classifyPositionRange, boundaryDistance } from "@/lib/analysis/range";
import { bigintString } from "@/lib/analysis/format";
import { normalizeTokenAmount, type TokenMetadata } from "@/lib/solana/tokens";
import { mapDlmmErrorCode } from "@/lib/meteora/programs";
import { analyzeTransaction } from "@/lib/solana/transactions";

const metadata: TokenMetadata = {
  mint: "Mint111111111111111111111111111111111111",
  decimals: 9,
  program: "SPL_TOKEN",
  symbol: "MINT",
  name: "Mint",
  isWrappedSol: false,
  metadataSource: "mint-account",
  retrievedAt: "2026-07-22T00:00:00.000Z"
};

describe("integration scenarios without network transport", () => {
  it("position at lower boundary is near lower, not fully active", () => {
    expect(classifyPositionRange(1, 10, 1)).toBe("NEAR_LOWER_BOUNDARY");
  });

  it("position at upper boundary is near upper", () => {
    expect(classifyPositionRange(1, 10, 10)).toBe("NEAR_UPPER_BOUNDARY");
  });

  it("out-of-range below affects health", () => {
    expect(healthForState("OUT_OF_RANGE_BELOW", true).score).toBeLessThan(50);
  });

  it("missing bin completeness penalizes health", () => {
    expect(healthForState("ACTIVE", false).score).toBeLessThan(healthForState("ACTIVE", true).score);
  });

  it("scenario down moves target bin downward", () => {
    expect(scenarioTargetBin(500, 10, -5)).toBeLessThan(500);
  });

  it("scenario builder returns the configured seven scenarios", () => {
    expect(buildScenarios(100, 200, 150, 25)).toHaveLength(7);
  });

  it("boundary distances retain signs outside ranges", () => {
    expect(boundaryDistance(100, 200, 90).binsToLower).toBe(-10);
  });

  it("normalizes fee-like amounts with metadata", () => {
    expect(normalizeTokenAmount("1230000000", metadata).display).toBe("1.23 MINT");
  });

  it("formats huge BN-like values exactly", () => {
    expect(bigintString({ toString: () => "999999999999999999999" })).toBe("999999999999999999999");
  });

  it("maps known Meteora slippage errors separately from generic invalid input", () => {
    expect(mapDlmmErrorCode(6003)?.name).toBe("ExceededAmountSlippageTolerance");
  });

  it("invalid transaction analysis does not touch RPC", async () => {
    const result = await analyzeTransaction("not-a-signature");
    expect(result.status).toBe("invalid");
    expect(result.evidence[0].id).toBe("invalid_signature_shape");
  });
});
