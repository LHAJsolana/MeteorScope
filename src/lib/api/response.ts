import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { env, endpointCategory, primaryRpcUrl } from "@/lib/env";

export const warningSchema = z.object({
  code: z.string(),
  message: z.string(),
  severity: z.enum(["info", "warning", "critical"]).default("warning")
});

export const provenanceSchema = z.object({
  source: z.string(),
  retrievedAt: z.string(),
  cluster: z.string(),
  rpcEndpointCategory: z.string(),
  sdkVersion: z.string(),
  dataApiStatus: z.enum(["not-used", "available", "unavailable", "partial"]),
  dataState: z.enum(["live", "cached", "fixture", "unavailable"]),
  valueKind: z.enum(["direct", "derived", "mixed", "unavailable"])
});

export type AnalysisWarning = z.infer<typeof warningSchema>;
export type DataProvenance = z.infer<typeof provenanceSchema>;

export function requestId() {
  return randomUUID();
}

export function baseProvenance(partial: Partial<DataProvenance> = {}): DataProvenance {
  return {
    source: partial.source ?? "MeteorScope deterministic analysis",
    retrievedAt: partial.retrievedAt ?? new Date().toISOString(),
    cluster: partial.cluster ?? env.SOLANA_CLUSTER,
    rpcEndpointCategory: partial.rpcEndpointCategory ?? endpointCategory(primaryRpcUrl()),
    sdkVersion: partial.sdkVersion ?? "1.9.13",
    dataApiStatus: partial.dataApiStatus ?? "not-used",
    dataState: partial.dataState ?? "live",
    valueKind: partial.valueKind ?? "mixed"
  };
}

export function ok<T>(
  data: T,
  options: { warnings?: AnalysisWarning[]; provenance?: DataProvenance; requestId?: string } = {}
) {
  return NextResponse.json({
    ok: true,
    data,
    warnings: options.warnings ?? [],
    provenance: options.provenance ?? baseProvenance(),
    requestId: options.requestId ?? requestId()
  });
}

export function fail(code: string, message: string, status = 400, retryable = false, details?: unknown) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        retryable,
        details: sanitizeErrorDetails(details)
      },
      requestId: requestId()
    },
    { status }
  );
}

export function sanitizeErrorDetails(details: unknown) {
  if (!details) return undefined;
  if (details instanceof Error) return { name: details.name, message: details.message };
  if (typeof details === "string") return details.slice(0, 500);
  if (typeof details === "object") return JSON.parse(JSON.stringify(details).slice(0, 1000)) as unknown;
  return details;
}
