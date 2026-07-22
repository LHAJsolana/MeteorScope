import { describe, expect, it } from "vitest";
import { sanitizeMonitoringContext } from "@/lib/monitoring/sentry";

describe("monitoring redaction", () => {
  it("redacts secret-bearing URLs", () => {
    const sanitized = sanitizeMonitoringContext({ rpc: "https://rpc.example.com/?api-key=secret" });
    expect(String(sanitized.rpc)).toContain("[redacted]");
  });
});
