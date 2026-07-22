import { env } from "@/lib/env";
import pkg from "../../../package.json";

export function releaseMetadata() {
  const commit = env.VERCEL_GIT_COMMIT_SHA || env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || "unknown";
  return {
    version: pkg.version,
    commitSha: commit === "unknown" ? "unknown" : commit.slice(0, 12),
    buildId: env.NEXT_PUBLIC_BUILD_ID,
    environment: process.env.NODE_ENV ?? "development",
    meteoraSdkVersion: "1.9.13"
  };
}
