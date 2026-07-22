# MeteorScope

Position intelligence and transaction diagnostics for Meteora DLMM.

MeteorScope is an independent open-source, read-only analytics app for the Meteora ecosystem on Solana. It has LP Mode for wallets, positions and pools, and Dev Mode for transaction diagnostics.

**MeteorScope uses AI only to explain verified structured findings. Blockchain data, balances, calculations and transaction diagnoses come from deterministic code and cited sources.** AI is not implemented in this MVP.

Independent open-source tool. Not affiliated with or endorsed by Meteora unless explicitly confirmed.

![MeteorScope public beta homepage](public/screenshots/home-public-beta.svg)

## Features

- Universal analyzer for wallet addresses, DLMM position addresses, DLMM pool addresses and Solana transaction signatures.
- Wallet position overview using the official Meteora DLMM SDK.
- Position reports with range state, boundary distance, raw composition, fees, rewards, bin visualization and scenario range simulation.
- Token normalization from mint accounts, with SPL Token / Token-2022 detection and safe metadata fallbacks.
- Pool intelligence with active bin, token mints, fee info, active-bin window and Data API enrichment.
- Transaction diagnostics with resolved account keys, inner instruction hierarchy, DLMM discriminator decoding, balance changes, known custom error mapping, logs and evidence IDs.
- Stable API response envelope with provenance.
- Health endpoint for RPC/Data API configuration, rate-limit mode, cache mode and decoder/error coverage.

## Unsupported

- No wallet signing.
- No swaps, deposits, withdrawals, claims, rebalancing or automated repair.
- No wallet-wide USD totals unless a verified source is added.
- No future fee, APR, APY or profit forecasts.
- Full semantic DLMM instruction decoding is partial; instruction names are decoded only from verified IDL discriminators.
- Persistent reports are disabled.
- Distributed rate limiting and external error monitoring are not configured.

## Installation

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000.

## Environment Variables

- `SOLANA_CLUSTER`
- `SOLANA_RPC_URL`
- `SOLANA_FALLBACK_RPC_URL`
- `METEORA_DATA_API_URL`
- `ENABLE_EXAMPLE_REPORTS`
- `REPORT_STORAGE_MODE`
- `AI_PROVIDER`
- `NEXT_PUBLIC_APP_URL`
- `RATE_LIMIT_MODE`
- `RATE_LIMIT_WINDOW_MS`
- `RATE_LIMIT_MAX_REQUESTS`
- `WALLET_POSITION_LIMIT`
- `RPC_TIMEOUT_MS`
- `RPC_RETRY_ATTEMPTS`
- `MAX_TRANSACTION_LOGS`
- `MAX_TRANSACTION_LOG_LINE_LENGTH`

`SOLANA_RPC_URL` is recommended for reliable wallet scans. Without it, MeteorScope uses public Solana endpoints and reports that degraded status.

## Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:browser
npm run smoke:live
npm run smoke:production
npm run audit
```

## Architecture

External dependencies are isolated:

- `src/lib/meteora`: SDK adapters and normalization.
- `src/lib/solana`: RPC connection, validation and transaction reads.
- `src/lib/data-api`: Meteora Data API client.
- `src/lib/analysis`: deterministic range, health, scenario and formatting logic.
- `src/app/api`: validated API routes with response envelopes.

## Data Sources

- Official Meteora DLMM SDK `@meteora-ag/dlmm`
- Solana RPC through `@solana/web3.js`
- Official Meteora DLMM Data API
- Official Meteora DLMM documentation and program error mapping

## Security And Privacy

MeteorScope does not need seed phrases, private keys or wallet connection for public analysis. Wallet addresses and transactions are public blockchain data. See `docs/security.md`.

## Methodology

See `docs/methodology.md`. The UI methodology page summarizes the same rules.

## Deployment

Restricted public beta deployment requires Vercel, a dedicated primary Solana RPC, a distinct fallback RPC, Upstash Redis rate limiting and Sentry configuration. See `docs/deployment.md`.

## Dependency Risk

See `docs/dependency-risk.md`. Current audit advisories are classified and accepted temporarily because no safe non-breaking fix is available.

## Contributing

Keep core analysis deterministic, cite external behavior, label fixtures clearly and do not add signing or trading automation to the read-only MVP.

## License

No license file has been added yet. Add one before public distribution.
