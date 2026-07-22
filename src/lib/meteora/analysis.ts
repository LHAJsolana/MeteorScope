import DLMM, { getPriceOfBinByBinId, type BinLiquidity, type LbPosition } from "@meteora-ag/dlmm";
import { PublicKey } from "@solana/web3.js";
import { baseProvenance } from "@/lib/api/response";
import { fetchDataApi } from "@/lib/data-api/client";
import { createDlmm, discoverPositionPool, dlmmOpt } from "@/lib/meteora/client";
import { getConnection } from "@/lib/solana/connection";
import { bigintString } from "@/lib/analysis/format";
import { boundaryDistance, buildScenarios, classifyPositionRange, healthForState } from "@/lib/analysis/range";
import type { BinLiquidityPoint, PoolAnalysis, PositionAnalysis, WalletAnalysis } from "@/lib/types";
import { getTokenMetadata, normalizeTokenAmount } from "@/lib/solana/tokens";
import { env } from "@/lib/env";

export async function analyzePool(address: string): Promise<PoolAnalysis> {
  const poolKey = new PublicKey(address);
  const dlmm = await createDlmm(poolKey);
  const activeBin = await dlmm.getActiveBin();
  const bins = await dlmm.getBinsAroundActiveBin(24, 24);
  const dataApi = await fetchDataApi(`/pools/${address}`);
  const feeInfo = dlmm.getFeeInfo();
  const [tokenX, tokenY] = await Promise.all([getTokenMetadata(dlmm.tokenX.publicKey), getTokenMetadata(dlmm.tokenY.publicKey)]);
  return {
    address,
    tokenXMint: dlmm.tokenX.publicKey.toBase58(),
    tokenYMint: dlmm.tokenY.publicKey.toBase58(),
    tokenX,
    tokenY,
    activeBinId: activeBin.binId,
    activePrice: activeBin.price,
    binStep: Number(bigintString(dlmm.lbPair.binStep)),
    feeInfo: {
      baseFeeRatePercentage: feeInfo.baseFeeRatePercentage.toString(),
      maxFeeRatePercentage: feeInfo.maxFeeRatePercentage.toString(),
      protocolFeePercentage: feeInfo.protocolFeePercentage.toString()
    },
    dataApi: dataApi.ok ? dataApi.data : undefined,
    bins: bins.bins.map(binPoint),
    provenance: baseProvenance({
      source: "Meteora DLMM SDK and DLMM Data API",
      dataApiStatus: dataApi.ok ? "available" : "unavailable",
      valueKind: "mixed"
    })
  };
}

export async function analyzePosition(address: string): Promise<PositionAnalysis> {
  const positionAddress = new PublicKey(address);
  const poolAddress = await discoverPositionPool(positionAddress);
  const dlmm = await createDlmm(poolAddress);
  const position = await dlmm.getPosition(positionAddress);
  return normalizePosition(position, dlmm, address, poolAddress.toBase58());
}

export async function analyzeWallet(address: string): Promise<WalletAnalysis> {
  const user = new PublicKey(address);
  const positionsByPool = await DLMM.getAllLbPairPositionsByUser(getConnection(), user, dlmmOpt(), {
    chunkSize: 20,
    isParallelExecution: true
  });
  const pools = [];
  let activeCount = 0;
  let partiallyActiveCount = 0;
  let outOfRangeCount = 0;

  for (const [poolAddress, info] of positionsByPool.entries()) {
    const dlmm = await createDlmm(new PublicKey(poolAddress));
    const positions = await Promise.all(
      info.lbPairPositionsData.slice(0, env.WALLET_POSITION_LIMIT).map((position) => normalizePosition(position, dlmm, position.publicKey.toBase58(), poolAddress))
    );
    for (const position of positions) {
      if (position.state === "ACTIVE") activeCount += 1;
      else if (position.state === "NEAR_LOWER_BOUNDARY" || position.state === "NEAR_UPPER_BOUNDARY") partiallyActiveCount += 1;
      else if (position.state === "OUT_OF_RANGE_ABOVE" || position.state === "OUT_OF_RANGE_BELOW") outOfRangeCount += 1;
    }
    pools.push({
      poolAddress,
      tokenXMint: info.tokenX.publicKey.toBase58(),
      tokenYMint: info.tokenY.publicKey.toBase58(),
      activeBinId: Number(bigintString(info.lbPair.activeId)),
      positions
    });
  }

  return {
    address,
    totalPositionCount: pools.reduce((sum, pool) => sum + pool.positions.length, 0),
    activeCount,
    partiallyActiveCount,
    outOfRangeCount,
    pools,
    provenance: baseProvenance({ source: "Meteora DLMM SDK getAllLbPairPositionsByUser", valueKind: "mixed" })
  };
}

async function normalizePosition(position: LbPosition, dlmm: Awaited<ReturnType<typeof createDlmm>>, address: string, poolAddress: string): Promise<PositionAnalysis> {
  const data = position.positionData;
  const activeBinId = Number(bigintString(dlmm.lbPair.activeId));
  const binStep = Number(bigintString(dlmm.lbPair.binStep));
  const [tokenX, tokenY, rewardOne, rewardTwo] = await Promise.all([
    getTokenMetadata(dlmm.tokenX.publicKey),
    getTokenMetadata(dlmm.tokenY.publicKey),
    dlmm.rewards[0]?.publicKey ? getTokenMetadata(dlmm.rewards[0].publicKey) : Promise.resolve(null),
    dlmm.rewards[1]?.publicKey ? getTokenMetadata(dlmm.rewards[1].publicKey) : Promise.resolve(null)
  ]);
  const empty = data.totalXAmount === "0" && data.totalYAmount === "0";
  const state = classifyPositionRange(data.lowerBinId, data.upperBinId, activeBinId, empty);
  const bins = data.positionBinData.map((bin) => ({
    binId: bin.binId,
    liquidity: bin.positionLiquidity,
    xAmount: bin.positionXAmount,
    yAmount: bin.positionYAmount,
    price: bin.price
  }));
  return {
    address,
    owner: data.owner.toBase58(),
    poolAddress,
    tokenXMint: dlmm.tokenX.publicKey.toBase58(),
    tokenYMint: dlmm.tokenY.publicKey.toBase58(),
    tokenX,
    tokenY,
    lowerBinId: data.lowerBinId,
    upperBinId: data.upperBinId,
    activeBinId,
    activePrice: getPriceOfBinByBinId(activeBinId, binStep).toString(),
    lowerPrice: getPriceOfBinByBinId(data.lowerBinId, binStep).toString(),
    upperPrice: getPriceOfBinByBinId(data.upperBinId, binStep).toString(),
    state,
    boundaryDistance: boundaryDistance(data.lowerBinId, data.upperBinId, activeBinId, binStep),
    composition: {
      totalXAmountRaw: data.totalXAmount,
      totalYAmountRaw: data.totalYAmount,
      tokenXAmount: normalizeTokenAmount(data.totalXAmount, tokenX),
      tokenYAmount: normalizeTokenAmount(data.totalYAmount, tokenY),
      percentageAvailable: false,
      percentageUnavailableReason: "Percentage composition requires a defensible common-value conversion. MeteorScope does not compare unlike token quantities directly.",
      source: "SDK PositionData totals plus verified mint decimals"
    },
    fees: {
      feeXRaw: bigintString(data.feeX),
      feeYRaw: bigintString(data.feeY),
      feeX: normalizeTokenAmount(bigintString(data.feeX), tokenX),
      feeY: normalizeTokenAmount(bigintString(data.feeY), tokenY),
      source: "Meteora SDK claimable swap fee values"
    },
    rewards: {
      rewardOneRaw: bigintString(data.rewardOne),
      rewardTwoRaw: bigintString(data.rewardTwo),
      rewardOne: rewardOne ? normalizeTokenAmount(bigintString(data.rewardOne), rewardOne) : undefined,
      rewardTwo: rewardTwo ? normalizeTokenAmount(bigintString(data.rewardTwo), rewardTwo) : undefined,
      source: "Meteora SDK liquidity-mining reward values when reward mints are configured"
    },
    bins,
    scenarios: buildScenarios(data.lowerBinId, data.upperBinId, activeBinId, binStep),
    health: healthForState(state, bins.length > 0),
    provenance: baseProvenance({ source: "Meteora DLMM SDK normalized PositionData and mint accounts", valueKind: "mixed" })
  };
}

function binPoint(bin: BinLiquidity): BinLiquidityPoint {
  return {
    binId: bin.binId,
    liquidity: bigintString(bin.supply),
    xAmount: bigintString(bin.xAmount),
    yAmount: bigintString(bin.yAmount),
    price: bin.price
  };
}
