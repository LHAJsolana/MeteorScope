# Deployment

MeteorScope is ready for a restricted public beta only when production dependencies are explicitly configured.

## Vercel Setup

- Install command: `npm ci`
- Build command: `npm run build`
- Node version: 22
- Framework preset: Next.js

## Required Production Variables

Names only:

- `NODE_ENV`
- `NEXT_PUBLIC_APP_URL`
- `SOLANA_CLUSTER`
- `SOLANA_RPC_URL`
- `SOLANA_FALLBACK_RPC_URL`
- `METEORA_DATA_API_URL`
- `RATE_LIMIT_MODE`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `CACHE_MODE`
- `SENTRY_DSN`
- `NEXT_PUBLIC_SENTRY_DSN`
- `SENTRY_AUTH_TOKEN`
- `SENTRY_ORG`
- `SENTRY_PROJECT`
- `ENABLE_EXAMPLE_REPORTS`
- `REPORT_STORAGE_MODE`
- `AI_PROVIDER`
- `GITHUB_REPOSITORY_URL`
- `ISSUE_REPORT_URL`

## RPC Requirements

Use a dedicated mainnet-beta RPC as primary. Do not launch public beta using only `https://api.mainnet-beta.solana.com`.

Configure a fallback RPC from a different provider. Readiness reports `not_ready` if production lacks a dedicated primary RPC or if the fallback is the same endpoint.

## Upstash Rate Limiting

Set `RATE_LIMIT_MODE=upstash` and configure Upstash REST URL/token. Memory mode is for local development or explicitly accepted restricted beta override only.

## Sentry

Configure server and client DSNs. Sentry must redact RPC URLs, tokens, cookies, authorization headers and raw transaction logs. The app continues when Sentry is unconfigured, but readiness reports monitoring as unconfigured.

## Endpoints

- Liveness: `/api/health`
- Readiness: `/api/readiness`

## Smoke Tests

Local or deployed:

```bash
BASE_URL=https://your-deployment.example npm run smoke:production
```

The smoke command checks homepage-adjacent API routes, readiness, real pool/wallet/position/transaction analysis and provenance.

## Rollback

Use Vercel deployment history to promote the previous working deployment. Re-run `npm run smoke:production` after rollback.

## Secret Rotation

Rotate primary RPC, fallback RPC, Upstash and Sentry tokens after suspected exposure. Never place real secret values in docs, issues or logs.

## Incident Checklist

- Check `/api/readiness`.
- Review Sentry for sanitized errors.
- Check rate-limit provider status.
- Check primary/fallback RPC status.
- Temporarily lower wallet limits if abuse is suspected.
- Disable example reports only if they cause operational risk.

## Dependency Risk

See `docs/dependency-risk.md`. Current advisories are accepted only for restricted beta and block a production-ready claim.

## Known Beta Limitations

- Distributed cache is not implemented.
- Full semantic DLMM instruction decoding is partial.
- Dependency audit is not green.
- Branch protection must be enabled after first stable release.
