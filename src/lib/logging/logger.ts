import { createHash } from "node:crypto";

type LogLevel = "debug" | "info" | "warn" | "error";

const secretPatterns = [
  /https?:\/\/[^\s"']*(api[-_]?key|token|secret|auth)[^\s"']*/gi,
  /(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi,
  /(UPSTASH_REDIS_REST_TOKEN|SENTRY_AUTH_TOKEN|SOLANA_RPC_URL|SOLANA_FALLBACK_RPC_URL)=\S+/gi
];

export function logEvent(level: LogLevel, event: string, fields: Record<string, unknown> = {}) {
  const payload = redact({
    level,
    event,
    timestamp: new Date().toISOString(),
    ...fields
  });
  const line = JSON.stringify(payload);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export function shortHash(value: string) {
  return createHash("sha256").update(value).digest("hex").slice(0, 12);
}

export function safePublicId(value: string) {
  if (value.length <= 16) return value;
  return `${value.slice(0, 6)}...${value.slice(-6)}#${shortHash(value)}`;
}

export function redact<T>(value: T): T {
  return JSON.parse(JSON.stringify(value), (_key, current) => {
    if (typeof current !== "string") return current;
    return secretPatterns.reduce((text, pattern) => text.replace(pattern, "[redacted]"), current);
  }) as T;
}
