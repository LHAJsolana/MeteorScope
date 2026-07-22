import { ok, baseProvenance } from "@/lib/api/response";
import { env, endpointCategory, primaryRpcUrl, redactUrl, validateProductionEnvironment } from "@/lib/env";
import { getConnection } from "@/lib/solana/connection";
import { fetchDataApi } from "@/lib/data-api/client";
import { rateLimitStatus } from "@/lib/api/rate-limit";
import { cacheStats } from "@/lib/utils/cache";
import { errorCoverage } from "@/lib/meteora/programs";
import { monitoringStatus } from "@/lib/monitoring/sentry";
import { releaseMetadata } from "@/lib/release/metadata";

export async function GET() {
  const envStatus = validateProductionEnvironment();
  const rpcUrl = primaryRpcUrl();
  const primary = await rpcCheck(rpcUrl, Boolean(env.SOLANA_RPC_URL));
  const fallback = env.SOLANA_FALLBACK_RPC_URL ? await rpcCheck(env.SOLANA_FALLBACK_RPC_URL, true) : { status: "unconfigured", endpointCategory: "unconfigured", slot: null };
  const dataApi = await fetchDataApi("/pools?limit=1");
  const rateLimit = rateLimitStatus();
  const criticalReady = envStatus.ok && primary.status === "ready" && (process.env.NODE_ENV !== "production" || rateLimit.distributed || env.ALLOW_MEMORY_RATE_LIMIT_IN_PRODUCTION);
  const readiness = criticalReady ? (dataApi.ok && (fallback.status === "ready" || fallback.status === "unconfigured") ? "ready" : "degraded") : "not_ready";
  return ok(
    {
      readiness,
      environment: envStatus.ok ? { status: "ready", warnings: envStatus.warnings } : { status: "not_ready", errors: envStatus.errors, warnings: envStatus.warnings },
      primaryRpc: primary,
      fallbackRpc: fallback,
      meteoraDataApi: dataApi.ok ? "ready" : "degraded",
      rateLimit,
      cache: cacheStats(),
      monitoring: monitoringStatus(),
      cluster: env.SOLANA_CLUSTER,
      release: releaseMetadata(),
      reportStorageMode: env.REPORT_STORAGE_MODE,
      aiProvider: env.AI_PROVIDER,
      exampleReports: env.ENABLE_EXAMPLE_REPORTS ? "enabled" : "disabled",
      meteoraCoverage: errorCoverage()
    },
    { provenance: baseProvenance({ dataApiStatus: dataApi.ok ? "available" : "unavailable", valueKind: "direct" }) }
  );
}

async function rpcCheck(url: string, configured: boolean) {
  if (!configured) return { status: "unconfigured", endpointCategory: "unconfigured", slot: null };
  try {
    const slot = await getConnection("confirmed", url).getSlot("confirmed");
    return { status: "ready", endpointCategory: endpointCategory(url), endpoint: redactUrl(url), slot };
  } catch {
    return { status: "not_ready", endpointCategory: endpointCategory(url), endpoint: redactUrl(url), slot: null };
  }
}
