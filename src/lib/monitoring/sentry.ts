import { env } from "@/lib/env";
import { logEvent, redact } from "@/lib/logging/logger";

export function monitoringStatus() {
  return {
    provider: "sentry",
    configured: Boolean(env.SENTRY_DSN || env.NEXT_PUBLIC_SENTRY_DSN),
    serverDsnConfigured: Boolean(env.SENTRY_DSN),
    clientDsnConfigured: Boolean(env.NEXT_PUBLIC_SENTRY_DSN)
  };
}

export function captureException(error: unknown, context: Record<string, unknown> = {}) {
  const message = error instanceof Error ? error.message : String(error);
  logEvent("error", "captured_exception", redact({ message, context, monitoringConfigured: monitoringStatus().configured }));
}

export function sanitizeMonitoringContext(context: Record<string, unknown>) {
  return redact(context);
}
