# MeteorScope Methodology

MeteorScope is read-only. It never signs transactions, asks for private keys or executes liquidity actions.

## Input Classification

Transaction signatures must be base58-shaped and 64 to 88 characters. Public keys are parsed with `@solana/web3.js` `PublicKey`. Address classification inspects account data where needed: pools are verified by `DLMM.create`; positions are decoded through SDK `wrapPosition`; other public keys are treated as wallet candidates.

## Position State

- `EMPTY`: SDK raw token totals are both zero.
- `OUT_OF_RANGE_BELOW`: active bin is below lower bin.
- `OUT_OF_RANGE_ABOVE`: active bin is above upper bin.
- `NEAR_LOWER_BOUNDARY`: active bin is inside range and within 10% of width, minimum one bin, from the lower boundary.
- `NEAR_UPPER_BOUNDARY`: active bin is inside range and within 10% of width, minimum one bin, from the upper boundary.
- `ACTIVE`: active bin is inside range and not near either boundary.
- `UNKNOWN`: range data is malformed or unavailable.

## Boundary Distance

Bin distance is direct subtraction:

- `binsToLower = activeBinId - lowerBinId`
- `binsToUpper = upperBinId - activeBinId`

When bin step is known, percentage distance is derived with:

`((1 + binStep / 10000) ^ binDistance - 1) * 100`

This is informational and depends on DLMM bin orientation. MeteorScope avoids presenting it as profit, loss or a forecast.

## Composition

Position composition is reported from SDK `PositionData.totalXAmount` and `totalYAmount` as raw integer token amounts plus decimal-adjusted amounts when mint accounts can be read. MeteorScope detects SPL Token versus Token-2022 by mint account owner and reads decimals through the SPL Token mint layout.

Percentage composition is intentionally unavailable unless both sides can be converted into a defensible common value. MeteorScope does not compare unlike token quantities directly.

## Liquidity Bins

Position reports render SDK `positionBinData`. Pool reports render a bounded active-bin window from `getBinsAroundActiveBin`. Wide visualizations are sampled for chart display; returned table data is not invented.

## Health Indicator

Health is a conservative categorical/numeric indicator based on range state and data completeness. It does not predict returns. Empty, unknown and out-of-range states receive low scores. Missing bin data applies a penalty.

## Scenario Simulation

Scenarios estimate target bins for -20%, -10%, -5%, 0%, +5%, +10% and +20% price moves using the bin-step logarithmic relationship. The output is range state only and is labeled hypothetical.

## Transaction Diagnostics

Transaction reports fetch Solana RPC transaction metadata with versioned transaction support up to version 0. MeteorScope resolves static keys plus writable and readonly Address Lookup Table keys from RPC metadata, preserving final account order. It decodes outer and inner compiled instruction account indexes against that resolved key list.

Meteora instruction names are decoded only when the installed official IDL exposes the discriminator. Unknown or short instruction data is preserved and labeled unknown or malformed.

Custom errors are mapped only when the installed official IDL exposes the code. Curated explanations and developer checks are conservative and do not propose automatic financial actions.

## Balance Changes

Transaction reports derive SOL balance changes from pre/post lamport arrays and token balance changes from pre/post token balance metadata. Fee-payer SOL deltas include transaction fee impact. Wrapped-SOL temporary account behavior is not interpreted as profit or loss.

## Confidence

- `CONFIRMED`: direct RPC, SDK or official error-code evidence.
- `HIGH`: multiple consistent evidence points.
- `MEDIUM`: plausible rule with incomplete context.
- `LOW`: weak hypothesis.
- `UNKNOWN`: insufficient evidence for a responsible diagnosis.

## Data Freshness

Every API response includes provenance with retrieval time, cluster, RPC endpoint category, SDK version, Data API status and whether values are direct, derived or mixed.

## Production Safeguards

API routes use configurable in-memory rate limiting for development/public beta. Health explicitly reports that this mode is not distributed. Transaction logs are capped by count and line length. Token metadata is cached in memory with retrieval timestamps. Wallet scans apply a configurable position limit.
