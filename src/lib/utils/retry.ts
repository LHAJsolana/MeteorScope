import { env } from "@/lib/env";

export async function withRetry<T>(operation: () => Promise<T>, retryable = isTransientError): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= env.RPC_RETRY_ATTEMPTS; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt >= env.RPC_RETRY_ATTEMPTS || !retryable(error)) break;
      await new Promise((resolve) => setTimeout(resolve, 150 * 2 ** attempt));
    }
  }
  throw lastError;
}

export function isTransientError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return message.includes("429") || message.includes("timeout") || message.includes("rate") || message.includes("fetch failed") || message.includes("econnreset");
}
