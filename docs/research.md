# MeteorScope Research Notes

Research date: 2026-07-22

## Installed Versions

- `@meteora-ag/dlmm`: 1.9.13
- `@solana/web3.js`: 1.98.4
- `next`: 16.2.11
- `zod`: 4.4.3
- `vitest`: 4.1.10
- `@playwright/test`: 1.61.1

## Official Sources Inspected

- Meteora documentation index: https://docs.meteora.ag/llms.txt
- Meteora DLMM TS SDK getting started: https://docs.meteora.ag/developer-guides/dlmm/typescript-sdk/getting-started
- Meteora DLMM TS SDK reference: https://docs.meteora.ag/developer-guides/dlmm/typescript-sdk/reference.md
- Meteora DLMM Data API pool endpoint: https://docs.meteora.ag/api-reference/dlmm/pools/pool.md
- Meteora DLMM program errors: https://docs.meteora.ag/developer-guides/dlmm/program/errors.md
- Meteora GitHub organization: https://github.com/MeteoraAg
- Official SDK package: `node_modules/@meteora-ag/dlmm/dist/index.d.ts`
- Solana JavaScript client used through `@solana/web3.js` 1.98.4.

## Confirmed SDK Surface

- `DLMM.create(connection: Connection, dlmm: PublicKey, opt?: Opt): Promise<DLMM>`
- `DLMM.getAllLbPairPositionsByUser(connection, userPubKey, opt?, getPositionsOpt?): Promise<Map<string, PositionInfo>>`
- `dlmm.getPosition(positionPubKey: PublicKey): Promise<LbPosition>`
- `dlmm.getActiveBin(): Promise<BinLiquidity>`
- `dlmm.getBinsAroundActiveBin(left: number, right: number): Promise<{ activeBin: number; bins: BinLiquidity[] }>`
- `dlmm.getBinsBetweenLowerAndUpperBound(lowerBinId, upperBinId, lowerBinArray?, upperBinArray?)`
- `dlmm.getFeeInfo(): FeeInfo`
- `getPriceOfBinByBinId(binId: number, binStep: number): Decimal`
- `createProgram(connection: Connection, opt?: Opt)`
- `wrapPosition(program, key, account)` exposes `lbPair()` for position account discovery.

`PositionData` includes `totalXAmount`, `totalYAmount`, `positionBinData`, `lowerBinId`, `upperBinId`, fees, rewards, owner and update metadata. Token amounts are raw integer strings or BN values.

## Data API Shape

The official pool endpoint is `GET https://dlmm.datapi.meteora.ag/pools/{address}`. The documented response includes pool address/name, token X/Y metadata, reserves, token amounts, pool config including `bin_step`, fee percentages, TVL, current price, volume, fees, protocol fees, cumulative metrics and tags.

MeteorScope treats Data API values as attributed enrichment. On-chain SDK/RPC reads remain the primary source for active bin, position range and raw position amounts.

## Program IDs

From official SDK reference and installed SDK constants:

- mainnet-beta: `LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo`
- devnet: `LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo`
- localhost: `LbVRzDTvBDEcrthxfZ4RL6yiq3uZw8bS6MwtdY6UhFQ`

## Error Mapping

The DLMM program errors page documents Anchor custom errors starting at 6000. The installed SDK also exports the IDL error registry. MeteorScope maps all installed IDL error codes by canonical name/message and adds curated explanations/checks for common LP and swap failures.

## Decisions

- Position-by-address first decodes the position account with `wrapPosition` to discover the pool, then uses `dlmm.getPosition`.
- Wallet analysis uses `DLMM.getAllLbPairPositionsByUser` with chunking enabled.
- No USD wallet total is calculated.
- Scenario simulation reports target bin and range state only.
- Composition uses SDK raw totals plus mint-account decimals. Percentage composition remains unavailable unless common-value conversion is defensible.
- Transaction diagnostics use RPC metadata, account lists, logs, verified error mappings, IDL instruction discriminators, inner instructions and balance changes.
- CommonJS import is required in Vitest/Node for `@meteora-ag/dlmm` because the package ESM build currently trips a directory-import error in this environment.

## Limitations And Uncertainty

- Public Solana RPC endpoints may rate-limit `getProgramAccounts` and historical transaction reads.
- Data API indexed values may lag on-chain state.
- SDK `PositionData` is a normalized SDK view; MeteorScope does not reimplement all DLMM math.
- Full semantic instruction decoding requires deeper account-layout handling beyond this beta pass. Current decoding verifies instruction names by discriminator and reconstructs CPI hierarchy from RPC metadata.
- Token metadata is not rendered as trusted HTML and is not required for core reports.
