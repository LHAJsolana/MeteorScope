# Security Review

MeteorScope is a read-only application.

## Implemented Safeguards

- No seed phrase, private key or signing input exists.
- No swaps, deposits, withdrawals, fee claims, rebalances or transaction builders are exposed.
- Environment values are validated and secret-bearing RPC URLs are redacted in health output.
- API routes validate inputs with Zod or Solana parsing helpers.
- Unknown errors are sanitized before returning JSON.
- Token metadata is not rendered as HTML.
- Transaction logs are truncated for display.
- Transaction findings link to evidence IDs rather than unsupported narrative claims.
- API routes use configurable in-memory rate limiting in beta mode.
- Token metadata and immutable-ish reads use short-lived in-memory caching.
- Security headers are configured in Next.js.
- Example data is visibly labeled and never used as a live fallback.

## Risks And Mitigations

- Public RPC can rate-limit expensive wallet position scans. The SDK call is chunked and API routes are rate-limited, but production should use a distributed limiter.
- Large wallets can still produce heavy responses. Future work should paginate and cache per-pool failures.
- Data API and RPC can disagree briefly. Reports include provenance and source labels.
- Full transaction instruction decoding is partial; unknown failures are labeled unknown instead of inferred.

## Not Implemented

- Persistent report storage.
- User accounts or authentication.
- Invasive analytics.
- AI summaries.
- Automated repair actions.
- Distributed rate limiting and external error monitoring.
