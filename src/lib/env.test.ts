import { describe, expect, it } from "vitest";
import { validateProductionEnvironment } from "@/lib/env";

const base = {
  NODE_ENV: "production",
  NEXT_PUBLIC_APP_URL: "https://meteorscope.xyz",
  SOLANA_CLUSTER: "mainnet-beta",
  SOLANA_RPC_URL: "https://dedicated-rpc.example.com",
  SOLANA_FALLBACK_RPC_URL: "https://fallback-rpc.example.com",
  METEORA_DATA_API_URL: "https://dlmm.datapi.meteora.ag",
  RATE_LIMIT_MODE: "upstash",
  UPSTASH_REDIS_REST_URL: "https://upstash.example.com",
  UPSTASH_REDIS_REST_TOKEN: "token",
  CACHE_MODE: "memory",
  ENABLE_EXAMPLE_REPORTS: "true",
  REPORT_STORAGE_MODE: "disabled",
  AI_PROVIDER: "disabled"
};

describe("production environment validation", () => {
  it("accepts dedicated RPC and Upstash rate limiting", () => {
    expect(validateProductionEnvironment(base).ok).toBe(true);
  });

  it("rejects public Solana RPC in production", () => {
    const result = validateProductionEnvironment({ ...base, SOLANA_RPC_URL: "https://api.mainnet-beta.solana.com" });
    expect(result.ok).toBe(false);
  });

  it("rejects memory rate limiting without explicit beta override", () => {
    const result = validateProductionEnvironment({ ...base, RATE_LIMIT_MODE: "memory", UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: "" });
    expect(result.ok).toBe(false);
  });

  it("allows memory rate limiting only with explicit production override", () => {
    const result = validateProductionEnvironment({ ...base, RATE_LIMIT_MODE: "memory", ALLOW_MEMORY_RATE_LIMIT_IN_PRODUCTION: "true" });
    expect(result.ok).toBe(true);
  });

  it("rejects missing Upstash credentials", () => {
    const result = validateProductionEnvironment({ ...base, UPSTASH_REDIS_REST_TOKEN: "" });
    expect(result.ok).toBe(false);
  });
});
