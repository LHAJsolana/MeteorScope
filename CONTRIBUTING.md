# Contributing

Thanks for helping improve MeteorScope.

## Principles

- Keep the app read-only.
- Do not add signing, custody, swaps, deposits, withdrawals or automated liquidity actions.
- Keep blockchain calculations deterministic and evidence-backed.
- Label fixtures and examples clearly.
- Do not commit secrets or private RPC URLs.

## Local Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:browser
```

Live smoke tests are optional and require a running app plus RPC access.
