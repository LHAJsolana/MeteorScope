import { describe, expect, it } from "vitest";
import { binDistanceToPricePct, boundaryDistance, classifyPositionRange, scenarioTargetBin } from "@/lib/analysis/range";

describe("range analysis", () => {
  it("classifies active bins at boundaries conservatively", () => {
    expect(classifyPositionRange(10, 20, 10)).toBe("NEAR_LOWER_BOUNDARY");
    expect(classifyPositionRange(10, 20, 20)).toBe("NEAR_UPPER_BOUNDARY");
  });

  it("classifies active and out-of-range states", () => {
    expect(classifyPositionRange(10, 30, 20)).toBe("ACTIVE");
    expect(classifyPositionRange(10, 30, 9)).toBe("OUT_OF_RANGE_BELOW");
    expect(classifyPositionRange(10, 30, 31)).toBe("OUT_OF_RANGE_ABOVE");
    expect(classifyPositionRange(10, 30, 20, true)).toBe("EMPTY");
  });

  it("calculates bin and price boundary distance", () => {
    const distance = boundaryDistance(100, 120, 110, 25);
    expect(distance.binsToLower).toBe(10);
    expect(distance.binsToUpper).toBe(10);
    expect(distance.pctToUpper).toMatch(/%$/);
  });

  it("converts bin distance to price percentage", () => {
    expect(binDistanceToPricePct(0, 25)).toBe("0.0000%");
    expect(binDistanceToPricePct(10, 25)).toMatch("2.5283%");
  });

  it("estimates scenario target bins from price moves", () => {
    expect(scenarioTargetBin(1000, 25, 0)).toBe(1000);
    expect(scenarioTargetBin(1000, 25, 10)).toBeGreaterThan(1000);
    expect(scenarioTargetBin(1000, 25, -10)).toBeLessThan(1000);
  });
});
