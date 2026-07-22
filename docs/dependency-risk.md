# Dependency Risk Assessment

Assessment date: 2026-07-22

Command: `npm audit --audit-level=moderate`

Do not run `npm audit fix --force` blindly. The current forced recommendation would introduce breaking dependency changes.

## Advisories

| Package | Version Path | Direct/Transitive | Runtime/Dev | Severity | Reachability | Available Upgrade | Breaking Risk | Mitigation | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `bigint-buffer` | `@meteora-ag/dlmm -> @solana/spl-token -> @solana/buffer-layout-utils -> bigint-buffer` | Transitive | Runtime | High | Potentially reachable through Solana token/account decoding. MeteorScope is read-only but decodes mint/token data. | No fix available in audit output. | N/A until upstream updates. | Keep read-only, avoid untrusted local binary input, track Solana/Meteora upstream. | Accept temporarily; blocks production-ready claim. |
| `bigint-buffer` | `@solana/spl-token -> @solana/buffer-layout-utils -> bigint-buffer` | Transitive | Runtime | High | Same as above. | No fix available. | N/A. | Same as above. | Accept temporarily; blocks production-ready claim. |
| `bigint-buffer` | `@solana/buffer-layout-utils -> bigint-buffer` | Transitive | Runtime | High | Same as above. | No fix available. | N/A. | Same as above. | Accept temporarily. |
| `uuid` | `@solana/web3.js -> jayson -> uuid` | Transitive | Runtime | Moderate | Low in MeteorScope because the app does not call uuid v3/v5/v6 with caller-provided buffers. | No fix available in audit output for current `@solana/web3.js` chain. | N/A. | Do not expose uuid buffer APIs; track `@solana/web3.js` releases. | Accept temporarily. |
| `uuid` | `@coral-xyz/anchor -> @solana/web3.js -> jayson -> uuid` | Transitive | Runtime | Moderate | Low; Anchor is used through Meteora SDK. | No fix available. | N/A. | Same as above. | Accept temporarily. |
| `uuid` | `@coral-xyz/borsh -> @solana/web3.js -> jayson -> uuid` | Transitive | Runtime | Moderate | Low. | No fix available. | N/A. | Same as above. | Accept temporarily. |
| `uuid` | `@solana/spl-token-group -> @solana/web3.js -> jayson -> uuid` | Transitive | Runtime | Moderate | Low. | No fix available. | N/A. | Same as above. | Accept temporarily. |
| `uuid` | `@solana/spl-token-metadata -> @solana/web3.js -> jayson -> uuid` | Transitive | Runtime | Moderate | Low. | No fix available. | N/A. | Same as above. | Accept temporarily. |
| `postcss` | `next -> postcss` | Transitive | Build/runtime framework dependency | Moderate | Low for MeteorScope because user-provided CSS is not stringified. | Audit suggests `npm audit fix --force`, but would install `next@9.3.3`. | High and invalid downgrade. | Do not render user CSS; track Next patched release. | Accept temporarily; do not force. |
| `sharp` | `next -> sharp` | Transitive | Build/runtime image optimization | High | Low; app does not process user-uploaded images. Next may load sharp internally. | Audit suggests force path with breaking downgrade. | High. | Do not accept user images; track Next/sharp patched release. | Accept temporarily; blocks production-ready claim. |
| `sharp` | direct transitive optional install under Next | Transitive | Runtime optional image path | High | Low with no user image upload. | `sharp >=0.35` exists, but Next pins its tree. | Medium/high if overridden without framework support. | Avoid image optimization of untrusted remote media. | Accept temporarily. |
| `@solana/web3.js` advisory chain | Direct dependency and SDK transitive dependency | Direct + transitive | Runtime | Moderate via `uuid` | Low for uuid buffer issue; high importance because RPC client is core. | No non-breaking audit fix shown. | Unknown until Solana publishes compatible fix. | Pin current tested version; monitor official Solana releases. | Accept temporarily. |
| `@solana/spl-token` advisory chain | Direct dependency and SDK transitive dependency | Direct + transitive | Runtime | High via `bigint-buffer` | Potentially reachable for mint parsing. | No non-breaking audit fix shown. | Unknown. | Keep parsing read-only; no private material; monitor releases. | Accept temporarily. |
| `@meteora-ag/dlmm` advisory chain | Direct dependency | Runtime | High via Solana/SPL/Anchor dependencies | Potentially reachable because core SDK is required for real data. | No replacement without losing official SDK support. | High. | Isolate SDK behind adapters; monitor Meteora SDK upgrades. | Accept temporarily; public beta should disclose dependency risk. |

## Summary

No safe non-breaking upgrade was identified by `npm audit`. The application remains suitable for local beta testing, but these advisories block a production-ready claim until upstream patched releases are available or dependencies are replaced with verified alternatives.

## Deployment Decision

- `bigint-buffer` via Solana/SPL/Meteora runtime chain: `ACCEPTED_FOR_RESTRICTED_BETA`, review when `@solana/spl-token` or `@meteora-ag/dlmm` releases a patched compatible chain.
- `uuid` via `jayson` / `@solana/web3.js`: `ACCEPTED_FOR_RESTRICTED_BETA`, low reachability in MeteorScope because affected uuid buffer APIs are not exposed by app code.
- `postcss` via Next: `ACCEPTED_FOR_RESTRICTED_BETA`, low reachability because MeteorScope does not stringify user-provided CSS.
- `sharp` via Next: `ACCEPTED_FOR_RESTRICTED_BETA`, low reachability because MeteorScope does not process user-uploaded images.

Overall decision: `ACCEPTED_FOR_RESTRICTED_BETA`.

This still blocks any “production-ready” claim. Re-review before public launch and after every dependency update PR.
