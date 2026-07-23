import { expect, test } from "@playwright/test";

const examples = {
  wallet: "5e2qRc1DNEXmyxP8qwPwJhRWjef7usLyi7v5xjqLr5G7",
  position: "2UyHePeaQNunut6AGWtfQMJevT2F9V9ooGh1FUKi7bSu",
  pool: "ARwi1S4DaiTG5DX7S4M4ZsrXqpMD1MrTmbu9ue2tpmEq",
  tx: "5TMy9ewRbKK1Chca5vEqVxRfXDCqgN9QTogNdRYSeWjffsrJaLx37g5sdEJQcjG4PQ2dXuKDLQLoH969pkovc5WU"
};

test("homepage loads and labels example data", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Understand your Meteora liquidity/i })).toBeVisible();
  await expect(page.getByText("Example data - not live on-chain analysis.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "How To Use MeteorScope" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "System Readiness" })).toBeVisible();
});

test("sidebar links point to real pages and do not share examples anchor", async ({ page }) => {
  await page.goto("/");
  const expected = [
    ["Overview", "/"],
    ["Wallet Analysis", "/wallet"],
    ["Position Inspection", "/position"],
    ["Pool Explorer", "/pool"],
    ["Failed Tx Diagnostics", "/tx"],
    ["Methodology Guide", "/methodology"],
    ["Status", "/status"],
    ["About", "/about"]
  ];
  for (const [label, href] of expected) {
    await expect(page.locator("aside a", { hasText: label })).toHaveAttribute("href", href);
  }
  await expect(page.locator('aside a[href="/#examples"]')).toHaveCount(0);
  await expect(page.locator('aside a[href="/#analyze"]')).toHaveCount(0);
});

test("sidebar marks the active route", async ({ page }) => {
  await page.goto("/pool");
  await expect(page.locator('aside a[href="/pool"]')).toHaveAttribute("aria-current", "page");
});

test("methodology, limitations, status and about pages load", async ({ page }) => {
  await page.goto("/methodology");
  await expect(page.getByRole("heading", { name: "Methodology" })).toBeVisible();
  await page.goto("/limitations");
  await expect(page.getByRole("heading", { name: "Limitations" })).toBeVisible();
  await page.goto("/status");
  await expect(page.locator("h1", { hasText: "System Status" })).toBeVisible();
  await page.goto("/about");
  await expect(page.getByText(/not an official Meteora product/i)).toBeVisible();
});

test("readiness endpoint exposes protection modes", async ({ page }) => {
  const response = await page.request.get("/api/readiness");
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.data.rateLimit.distributed).toBe(false);
  expect(body.data.cache.mode).toBe("memory");
});

test("analyzer pages render direct forms and verified examples", async ({ page }) => {
  const pages = [
    ["/wallet", "Wallet Analysis", "Enter a Solana wallet address", "Try verified wallet"],
    ["/position", "Position Inspection", "Enter a Meteora DLMM position address", "Try verified position"],
    ["/pool", "Pool Explorer", "Enter a Meteora DLMM pool address", "Try verified pool"],
    ["/tx", "Failed Tx Diagnostics", "Enter a Solana transaction signature", "Try verified failed transaction"]
  ];
  for (const [url, title, placeholder, exampleLabel] of pages) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: title }).first()).toBeVisible();
    await expect(page.getByPlaceholder(placeholder)).toBeVisible();
    await expect(page.getByRole("button", { name: "Analyze" })).toBeVisible();
    await expect(page.getByRole("button", { name: exampleLabel })).toBeVisible();
    await expect(page.getByRole("link", { name: exampleLabel })).toHaveAttribute("href", new RegExp(`^${url}/`));
  }
});

test("direct analyzer validates empty input and supports Enter navigation", async ({ page }) => {
  await page.goto("/wallet");
  await page.getByRole("button", { name: "Analyze" }).click();
  await expect(page.locator('div[role="alert"]', { hasText: "Input required" })).toContainText("Paste a wallet address");
  await page.getByPlaceholder("Enter a Solana wallet address").fill(examples.wallet);
  await page.getByPlaceholder("Enter a Solana wallet address").press("Enter");
  await expect(page).toHaveURL(new RegExp(`/wallet/${examples.wallet}`), { timeout: 15_000 });
});

test("homepage universal analyzer shows loading, classification and navigates", async ({ page }) => {
  await page.route("**/api/analyze", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, data: { type: "transaction", route: `/tx/${examples.tx}` }, requestId: "test-request" })
    });
  });
  await page.goto("/");
  await page.getByPlaceholder("Wallet, position, pool or transaction signature").fill(examples.tx);
  await page.getByRole("button", { name: "Analyze" }).click();
  await expect(page.getByText("Identifying account type...")).toBeVisible();
  await expect(page.getByText("Detected: Solana transaction signature. Opening report...")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/tx/${examples.tx}`), { timeout: 15_000 });
});

test("homepage universal analyzer shows visible invalid input feedback", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Wallet, position, pool or transaction signature").fill("definitely not solana");
  await page.getByRole("button", { name: "Analyze" }).click();
  const alert = page.locator('div[role="alert"]', { hasText: "Could not identify this input" });
  await expect(alert).toContainText("Could not identify this input", { timeout: 15_000 });
  await expect(alert).toContainText("Retry after correcting the input.");
});

test("verified example buttons are prominent on the homepage", async ({ page }) => {
  await page.goto("/");
  for (const label of ["Try verified wallet", "Try verified position", "Try verified pool", "Try verified failed transaction"]) {
    await expect(page.getByRole("link", { name: label }).first()).toBeVisible();
  }
});

test("invalid transaction route renders visible error state", async ({ page }) => {
  await page.goto("/tx/not-a-signature");
  await expect(page.getByRole("heading", { name: "Transaction Diagnostic" })).toBeVisible();
  await expect(page.getByText("Invalid transaction signature")).toBeVisible();
});

test("pool error state renders for malformed address", async ({ page }) => {
  await page.goto("/pool/not-a-pool");
  await expect(page.getByRole("heading", { name: "Pool Analysis Unavailable" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Check system status" })).toBeVisible();
});

test("navigation links are keyboard reachable", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Methodology", exact: true })).toBeVisible();
});

test("analyzer inputs remain usable across common widths", async ({ page }) => {
  for (const width of [320, 375, 768, 1366, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const input = page.getByPlaceholder("Wallet, position, pool or transaction signature");
    await expect(input).toBeVisible();
    const box = await input.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(width < 400 ? 230 : 300);
  }
});

test("layout has no critical horizontal overflow", async ({ page }) => {
  for (const width of [320, 375, 768, 1366, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(4);
  }
});
