import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { logEvent, shortHash } from "@/lib/logging/logger";

const buckets = new Map<string, { resetAt: number; count: number }>();
export type RateLimitPolicy = "classify" | "wallet" | "position" | "pool" | "transaction" | "health";

const policies: Record<RateLimitPolicy, { max: number; windowMs: number; failClosed: boolean }> = {
  classify: { max: Number(process.env.RATE_LIMIT_CLASSIFY_PER_MINUTE ?? 30), windowMs: 60_000, failClosed: true },
  wallet: { max: Number(process.env.RATE_LIMIT_WALLET_PER_MINUTE ?? 10), windowMs: 60_000, failClosed: true },
  position: { max: Number(process.env.RATE_LIMIT_POSITION_PER_MINUTE ?? 20), windowMs: 60_000, failClosed: true },
  pool: { max: Number(process.env.RATE_LIMIT_POOL_PER_MINUTE ?? 30), windowMs: 60_000, failClosed: true },
  transaction: { max: Number(process.env.RATE_LIMIT_TX_PER_MINUTE ?? 20), windowMs: 60_000, failClosed: true },
  health: { max: 120, windowMs: 60_000, failClosed: false }
};

export async function checkRateLimit(request: Request, policy: RateLimitPolicy = "classify") {
  if (env.RATE_LIMIT_MODE === "disabled") return null;
  const key = clientKey(request);
  const selected = policies[policy];
  if (env.RATE_LIMIT_MODE === "upstash") {
    try {
      const limited = await checkUpstash(key, policy, selected.max, selected.windowMs);
      if (limited) return rateLimitedResponse(selected.windowMs);
      return null;
    } catch (error) {
      logEvent("warn", "rate_limit_provider_failure", { policy, client: shortHash(key), error: error instanceof Error ? error.message : "unknown" });
      if (selected.failClosed) return rateLimitedResponse(selected.windowMs, "Rate-limit provider unavailable; request blocked by conservative beta policy.");
      return null;
    }
  }
  const now = Date.now();
  const bucketKey = `${policy}:${key}`;
  const current = buckets.get(bucketKey);
  if (!current || current.resetAt <= now) {
    buckets.set(bucketKey, { resetAt: now + selected.windowMs, count: 1 });
    return null;
  }
  current.count += 1;
  if (current.count > selected.max) return rateLimitedResponse(current.resetAt - now);
  return null;
}

export function rateLimitStatus() {
  return {
    mode: env.RATE_LIMIT_MODE,
    distributed: env.RATE_LIMIT_MODE === "upstash",
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
    policies,
    providerConfigured: env.RATE_LIMIT_MODE === "upstash" ? Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) : true,
    activeBuckets: buckets.size
  };
}

function clientKey(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip");
  return forwardedFor || realIp || "local";
}

function rateLimitedResponse(retryAfterMs: number, message = "Too many requests. Try again after the rate-limit window.") {
  return NextResponse.json(
    { ok: false, error: { code: "RATE_LIMITED", message, retryable: true }, requestId: crypto.randomUUID() },
    { status: 429, headers: { "retry-after": `${Math.max(1, Math.ceil(retryAfterMs / 1000))}` } }
  );
}

async function checkUpstash(key: string, policy: string, max: number, windowMs: number) {
  const redisKey = `rl:${policy}:${shortHash(key)}:${Math.floor(Date.now() / windowMs)}`;
  const response = await fetch(`${env.UPSTASH_REDIS_REST_URL}/pipeline`, {
    method: "POST",
    headers: { authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["PEXPIRE", redisKey, `${windowMs}`]
    ])
  });
  if (!response.ok) throw new Error(`Upstash rate-limit request failed: ${response.status}`);
  const result = (await response.json()) as Array<{ result: number }>;
  return Number(result[0]?.result ?? 0) > max;
}
