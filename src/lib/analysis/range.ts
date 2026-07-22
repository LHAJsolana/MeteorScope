import type { PositionState, RangeScenario } from "@/lib/types";

export function classifyPositionRange(lowerBinId: number, upperBinId: number, activeBinId: number, empty = false): PositionState {
  if (empty) return "EMPTY";
  if (upperBinId < lowerBinId) return "UNKNOWN";
  if (activeBinId < lowerBinId) return "OUT_OF_RANGE_BELOW";
  if (activeBinId > upperBinId) return "OUT_OF_RANGE_ABOVE";
  const width = upperBinId - lowerBinId + 1;
  const nearThreshold = Math.max(1, Math.ceil(width * 0.1));
  if (activeBinId - lowerBinId <= nearThreshold) return "NEAR_LOWER_BOUNDARY";
  if (upperBinId - activeBinId <= nearThreshold) return "NEAR_UPPER_BOUNDARY";
  return "ACTIVE";
}

export function boundaryDistance(lowerBinId: number, upperBinId: number, activeBinId: number, binStep?: number) {
  const binsToLower = activeBinId - lowerBinId;
  const binsToUpper = upperBinId - activeBinId;
  return {
    binsToLower,
    binsToUpper,
    nearestBoundaryBins: Math.min(Math.abs(binsToLower), Math.abs(binsToUpper)),
    pctToLower: binStep ? binDistanceToPricePct(binsToLower, binStep) : undefined,
    pctToUpper: binStep ? binDistanceToPricePct(binsToUpper, binStep) : undefined
  };
}

export function binDistanceToPricePct(binDistance: number, binStep: number) {
  const ratio = (1 + binStep / 10_000) ** binDistance - 1;
  return `${(ratio * 100).toFixed(4)}%`;
}

export function scenarioTargetBin(activeBinId: number, binStep: number, priceMovePct: number) {
  const ratio = 1 + priceMovePct / 100;
  if (ratio <= 0) return activeBinId;
  return Math.round(activeBinId + Math.log(ratio) / Math.log(1 + binStep / 10_000));
}

export function buildScenarios(lowerBinId: number, upperBinId: number, activeBinId: number, binStep: number): RangeScenario[] {
  return [-20, -10, -5, 0, 5, 10, 20].map((move) => {
    const target = scenarioTargetBin(activeBinId, binStep, move);
    return {
      label: move === 0 ? "Current price" : `Price ${move > 0 ? "up" : "down"} ${Math.abs(move)}%`,
      priceMovePct: move,
      estimatedTargetBin: target,
      state: classifyPositionRange(lowerBinId, upperBinId, target),
      disclaimer: "Hypothetical simulation - not a price forecast or guaranteed outcome."
    };
  });
}

export function healthForState(state: PositionState, hasCompleteBins: boolean) {
  const stateScore: Record<PositionState, number> = {
    ACTIVE: 88,
    NEAR_LOWER_BOUNDARY: 66,
    NEAR_UPPER_BOUNDARY: 66,
    OUT_OF_RANGE_BELOW: 35,
    OUT_OF_RANGE_ABOVE: 35,
    EMPTY: 10,
    CLOSED: 0,
    UNKNOWN: 20
  };
  const completenessPenalty = hasCompleteBins ? 0 : 12;
  return {
    state,
    score: Math.max(0, stateScore[state] - completenessPenalty),
    components: [
      { name: "Range state", result: state, weight: 0.7 },
      { name: "Bin data completeness", result: hasCompleteBins ? "complete-or-windowed" : "unavailable", weight: 0.3 }
    ],
    explanation: "Conservative indicator based on active-bin position within the range and data completeness. It does not predict profit."
  };
}
