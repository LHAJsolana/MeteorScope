import { z } from "zod";

const envSchema = z.object({
  SOLANA_CLUSTER: z.enum(["mainnet-beta", "devnet", "testnet", "localhost"]).default("mainnet-beta"),
  SOLANA_RPC_URL: z.string().trim().optional().default(""),
  SOLANA_FALLBACK_RPC_URL: z.string().trim().optional().default(""),
  METEORA_DATA_API_URL: z.string().url().default("https://dlmm.datapi.meteora.ag"),
  ENABLE_EXAMPLE_REPORTS: z
    .string()
    .optional()
    .default("true")
    .transform((value) => value === "true"),
  REPORT_STORAGE_MODE: z.enum(["disabled", "postgres"]).default("disabled"),
  AI_PROVIDER: z.enum(["disabled", "openai", "anthropic"]).default("disabled"),
  NEXT_PUBLIC_APP_URL: z.string().url().optional().default("http://localhost:3000"),
  GITHUB_REPOSITORY_URL: z.string().url().optional().default("https://github.com/LHAJsolana/MeteorScope"),
  ISSUE_REPORT_URL: z.string().url().optional().default("https://github.com/LHAJsolana/MeteorScope/issues/new/choose"),
  RATE_LIMIT_MODE: z.enum(["memory", "upstash", "disabled"]).default("memory"),
  ALLOW_MEMORY_RATE_LIMIT_IN_PRODUCTION: z
    .string()
    .optional()
    .default("false")
    .transform((value) => value === "true"),
  UPSTASH_REDIS_REST_URL: z.string().trim().optional().default(""),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().optional().default(""),
  CACHE_MODE: z.enum(["memory", "disabled"]).default("memory"),
  SENTRY_DSN: z.string().trim().optional().default(""),
  NEXT_PUBLIC_SENTRY_DSN: z.string().trim().optional().default(""),
  SENTRY_AUTH_TOKEN: z.string().trim().optional().default(""),
  SENTRY_ORG: z.string().trim().optional().default(""),
  SENTRY_PROJECT: z.string().trim().optional().default(""),
  VERCEL_GIT_COMMIT_SHA: z.string().trim().optional().default(""),
  NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA: z.string().trim().optional().default(""),
  NEXT_PUBLIC_BUILD_ID: z.string().trim().optional().default("development"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1_000).default(60_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).default(60),
  WALLET_POSITION_LIMIT: z.coerce.number().int().min(1).default(100),
  RPC_TIMEOUT_MS: z.coerce.number().int().min(1_000).default(12_000),
  RPC_RETRY_ATTEMPTS: z.coerce.number().int().min(0).max(5).default(2),
  MAX_TRANSACTION_LOGS: z.coerce.number().int().min(10).max(1_000).default(300),
  MAX_TRANSACTION_LOG_LINE_LENGTH: z.coerce.number().int().min(80).max(2_000).default(500)
});

export const env = envSchema.parse(process.env);

export type EnvValidationResult =
  | { ok: true; warnings: string[] }
  | { ok: false; errors: string[]; warnings: string[] };

export function validateProductionEnvironment(runtime: Record<string, string | undefined> = process.env): EnvValidationResult {
  const parsed = envSchema.safeParse(runtime);
  const warnings: string[] = [];
  const errors: string[] = [];
  if (!parsed.success) {
    for (const issue of parsed.error.issues) errors.push(`Invalid or missing ${issue.path.join(".")}`);
    return { ok: false, errors, warnings };
  }
  const value = parsed.data;
  const isProduction = runtime.NODE_ENV === "production";
  if (!isProduction) {
    if (!value.SOLANA_RPC_URL) warnings.push("SOLANA_RPC_URL is empty; development will use public Solana RPC fallback.");
    return { ok: true, warnings };
  }
  if (!value.NEXT_PUBLIC_APP_URL) errors.push("Missing NEXT_PUBLIC_APP_URL");
  if (!value.SOLANA_RPC_URL) errors.push("Missing SOLANA_RPC_URL; production requires a dedicated primary RPC.");
  if (value.SOLANA_RPC_URL && isPublicSolanaRpc(value.SOLANA_RPC_URL)) errors.push("SOLANA_RPC_URL must not be a public Solana RPC endpoint in production.");
  if (value.SOLANA_RPC_URL && !isValidHttpUrl(value.SOLANA_RPC_URL)) errors.push("SOLANA_RPC_URL must be a valid HTTP(S) URL.");
  if (value.SOLANA_FALLBACK_RPC_URL && !isValidHttpUrl(value.SOLANA_FALLBACK_RPC_URL)) errors.push("SOLANA_FALLBACK_RPC_URL must be a valid HTTP(S) URL.");
  if (value.SOLANA_FALLBACK_RPC_URL && redactUrl(value.SOLANA_FALLBACK_RPC_URL) === redactUrl(value.SOLANA_RPC_URL)) errors.push("SOLANA_FALLBACK_RPC_URL must be different from SOLANA_RPC_URL.");
  if (value.RATE_LIMIT_MODE === "memory" && !value.ALLOW_MEMORY_RATE_LIMIT_IN_PRODUCTION) errors.push("RATE_LIMIT_MODE=memory is not allowed in production without ALLOW_MEMORY_RATE_LIMIT_IN_PRODUCTION=true.");
  if (value.RATE_LIMIT_MODE === "upstash" && (!value.UPSTASH_REDIS_REST_URL || !value.UPSTASH_REDIS_REST_TOKEN)) errors.push("RATE_LIMIT_MODE=upstash requires UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.");
  if (value.RATE_LIMIT_MODE === "disabled") errors.push("RATE_LIMIT_MODE=disabled is not allowed in production.");
  return errors.length ? { ok: false, errors, warnings } : { ok: true, warnings };
}

export function primaryRpcUrl() {
  if (env.SOLANA_RPC_URL) return env.SOLANA_RPC_URL;
  if (env.SOLANA_CLUSTER === "mainnet-beta") return "https://api.mainnet-beta.solana.com";
  if (env.SOLANA_CLUSTER === "devnet") return "https://api.devnet.solana.com";
  if (env.SOLANA_CLUSTER === "testnet") return "https://api.testnet.solana.com";
  return "http://127.0.0.1:8899";
}

export function endpointCategory(url: string) {
  if (!url) return "unconfigured";
  if (url.includes("api.mainnet-beta.solana.com") || url.includes("api.devnet.solana.com")) {
    return "public-solana-endpoint";
  }
  return "configured-rpc";
}

export function isPublicSolanaRpc(url: string) {
  return url.includes("api.mainnet-beta.solana.com") || url.includes("api.devnet.solana.com") || url.includes("api.testnet.solana.com");
}

function isValidHttpUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function redactUrl(url: string) {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.host}${parsed.pathname === "/" ? "" : parsed.pathname}`;
  } catch {
    return "invalid-url";
  }
}
