import { describe, expect, it } from "vitest";
import { redact, safePublicId, shortHash } from "@/lib/logging/logger";

describe("structured logging helpers", () => {
  it("redacts bearer tokens", () => {
    expect(redact({ header: "Bearer abcdefghijklmnop" }).header).toContain("[redacted]");
  });

  it("hashes identifiers consistently", () => {
    expect(shortHash("same")).toBe(shortHash("same"));
  });

  it("truncates public identifiers with hash", () => {
    expect(safePublicId("1234567890abcdefghijklmnopqrstuvwxyz")).toContain("#");
  });
});
