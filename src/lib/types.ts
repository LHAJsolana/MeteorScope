import { z } from "zod";
import type { DataProvenance } from "@/lib/api/response";

export const positionStateSchema = z.enum([
  "ACTIVE",
  "NEAR_LOWER_BOUNDARY",
  "NEAR_UPPER_BOUNDARY",
  "OUT_OF_RANGE_BELOW",
  "OUT_OF_RANGE_ABOVE",
  "EMPTY",
  "CLOSED",
  "UNKNOWN"
]);

export type PositionState = z.infer<typeof positionStateSchema>;

export type DiagnosticConfidence = "CONFIRMED" | "HIGH" | "MEDIUM" | "LOW" | "UNKNOWN";

export interface DiagnosticFinding {
  id: string;
  title: string;
  severity: "info" | "warning" | "error";
  confidence: DiagnosticConfidence;
  explanation: string;
  evidence: { label: string; value: string }[];
  evidenceIds?: string[];
  suggestedChecks?: string[];
}

export interface EvidenceItem {
  id: string;
  type: "error" | "instruction" | "log" | "account" | "balance" | "metadata";
  label: string;
  value: string;
}

export interface BinLiquidityPoint {
  binId: number;
  liquidity: string;
  xAmount?: string;
  yAmount?: string;
  price?: string;
}

export interface RangeScenario {
  label: string;
  priceMovePct: number;
  estimatedTargetBin: number;
  state: PositionState;
  disclaimer: string;
}

export interface PositionAnalysis {
  address: string;
  owner: string;
  poolAddress: string;
  tokenXMint?: string;
  tokenYMint?: string;
  tokenX?: TokenDisplay;
  tokenY?: TokenDisplay;
  lowerBinId: number;
  upperBinId: number;
  activeBinId: number;
  activePrice?: string;
  lowerPrice?: string;
  upperPrice?: string;
  state: PositionState;
  boundaryDistance: {
    binsToLower: number;
    binsToUpper: number;
    nearestBoundaryBins: number;
    pctToLower?: string;
    pctToUpper?: string;
  };
  composition: {
    totalXAmountRaw: string;
    totalYAmountRaw: string;
    tokenXAmount?: NormalizedAmountDisplay;
    tokenYAmount?: NormalizedAmountDisplay;
    percentageAvailable: boolean;
    percentageUnavailableReason: string;
    source: string;
  };
  fees: { feeXRaw: string; feeYRaw: string; feeX?: NormalizedAmountDisplay; feeY?: NormalizedAmountDisplay; source: string };
  rewards: { rewardOneRaw: string; rewardTwoRaw: string; rewardOne?: NormalizedAmountDisplay; rewardTwo?: NormalizedAmountDisplay; source: string };
  bins: BinLiquidityPoint[];
  scenarios: RangeScenario[];
  health: {
    state: PositionState;
    score: number;
    components: { name: string; result: string; weight: number }[];
    explanation: string;
  };
  provenance: DataProvenance;
}

export interface TokenDisplay {
  mint: string;
  symbol: string;
  name: string;
  decimals: number | null;
  program: "SPL_TOKEN" | "TOKEN_2022" | "UNKNOWN";
  isWrappedSol: boolean;
  metadataSource: string;
  retrievedAt: string;
}

export interface NormalizedAmountDisplay {
  mint: string;
  raw: string;
  decimals: number | null;
  amount: string | null;
  display: string;
  symbol: string;
  tokenProgram: "SPL_TOKEN" | "TOKEN_2022" | "UNKNOWN";
  source: string;
}

export interface WalletAnalysis {
  address: string;
  totalPositionCount: number;
  activeCount: number;
  partiallyActiveCount: number;
  outOfRangeCount: number;
  pools: {
    poolAddress: string;
    tokenXMint?: string;
    tokenYMint?: string;
    activeBinId: number;
    positions: PositionAnalysis[];
  }[];
  provenance: DataProvenance;
}

export interface PoolAnalysis {
  address: string;
  tokenXMint: string;
  tokenYMint: string;
  tokenX?: TokenDisplay;
  tokenY?: TokenDisplay;
  activeBinId: number;
  activePrice: string;
  binStep?: number;
  feeInfo?: {
    baseFeeRatePercentage: string;
    maxFeeRatePercentage: string;
    protocolFeePercentage: string;
  };
  dataApi?: unknown;
  bins: BinLiquidityPoint[];
  provenance: DataProvenance;
}

export interface TransactionAnalysis {
  signature: string;
  status: "invalid" | "not_found" | "succeeded" | "failed";
  meteoraInteraction: "detected" | "not_detected" | "unknown";
  slot?: number;
  blockTime?: number | null;
  fee?: number | null;
  failedInstructionIndex?: number | null;
  findings: DiagnosticFinding[];
  evidence: EvidenceItem[];
  instructions: DecodedInstruction[];
  balanceChanges: BalanceChange[];
  decodingCoverage: { meteoraDecoded: number; meteoraTotal: number };
  logs: string[];
  accounts: string[];
  provenance: DataProvenance;
}

export interface DecodedInstruction {
  id: string;
  index: number;
  innerIndex: number | null;
  parentIndex: number | null;
  depth: number;
  programId: string;
  programName: string;
  accounts: string[];
  data: string;
  decodedName: string | null;
  decodeStatus: "decoded" | "unknown" | "partial" | "malformed";
}

export interface BalanceChange {
  id: string;
  account: string;
  owner?: string | null;
  mint?: string | null;
  symbol?: string | null;
  rawDelta: string;
  amountDelta?: string | null;
  display: string;
  kind: "SOL" | "SPL_TOKEN";
  writable: boolean;
  note?: string;
}
