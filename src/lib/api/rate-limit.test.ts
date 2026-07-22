import { describe, expect, it } from "vitest";
import { rateLimitStatus } from "@/lib/api/rate-limit";

describe("rate-limit status", () => {
  it("reports honest in-memory mode", () => {
    const status = rateLimitStatus();
    expect(status.distributed).toBe(false);
    expect(["memory", "disabled"]).toContain(status.mode);
  });
});
