import { describe, expect, it } from "vitest";
import { decodeMeteoraInstruction, errorCoverage, getMeteoraProgramIds, mapDlmmErrorCode } from "@/lib/meteora/programs";

describe("meteora program registry", () => {
  it("exposes confirmed program IDs", () => {
    expect(getMeteoraProgramIds()).toContain("LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo");
  });

  it("maps verified custom errors from IDL", () => {
    const mapped = mapDlmmErrorCode(6002);
    expect(mapped?.name).toBe("InvalidInput");
    expect(mapped?.suggestedChecks.length).toBeGreaterThan(0);
  });

  it("returns null for unknown custom errors", () => {
    expect(mapDlmmErrorCode(999999)).toBeNull();
  });

  it("reports decoder and error coverage", () => {
    expect(errorCoverage().mappedErrors).toBeGreaterThan(50);
    expect(errorCoverage().decodedInstructions).toBeGreaterThan(10);
  });

  it("does not guess short instruction data", () => {
    expect(decodeMeteoraInstruction(Buffer.from([1, 2]).toString("base64")).status).toBe("malformed");
  });
});
