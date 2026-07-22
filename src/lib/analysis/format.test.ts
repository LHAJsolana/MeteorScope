import { describe, expect, it } from "vitest";
import BN from "bn.js";
import { bigintString } from "@/lib/analysis/format";

describe("bigint formatting", () => {
  it("keeps integer strings and BN values exact", () => {
    expect(bigintString("12345678901234567890")).toBe("12345678901234567890");
    expect(bigintString(new BN("12345678901234567890"))).toBe("12345678901234567890");
    expect(bigintString(42)).toBe("42");
  });
});
