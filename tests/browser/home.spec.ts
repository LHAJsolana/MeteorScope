import { expect, test } from "@playwright/test";

test("homepage loads and labels example data", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Understand your Meteora liquidity/i })).toBeVisible();
  await expect(page.getByText("Example data - not live on-chain analysis.")).toBeVisible();
});

test("methodology and limitations pages load", async ({ page }) => {
  await page.goto("/methodology");
  await expect(page.getByRole("heading", { name: "Methodology" })).toBeVisible();
  await page.goto("/limitations");
  await expect(page.getByRole("heading", { name: "Limitations" })).toBeVisible();
});

test("about page shows independent disclaimer", async ({ page }) => {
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

test("invalid transaction route renders error state or invalid report", async ({ page }) => {
  await page.goto("/tx/not-a-signature");
  await expect(page.getByRole("heading", { name: "Transaction Diagnostic" })).toBeVisible();
  await expect(page.getByText("Invalid transaction signature")).toBeVisible();
});

test("pool error state renders for malformed address", async ({ page }) => {
  await page.goto("/pool/not-a-pool");
  await expect(page.getByText(/Pool Analysis Unavailable/i)).toBeVisible();
});

test("navigation links are keyboard reachable", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Methodology", exact: true })).toBeVisible();
});

test("analyzer rejects unsupported text without navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Wallet, position, pool or transaction signature").fill("definitely not solana");
  await page.getByRole("button", { name: "Analyze" }).click();
  await expect(page.getByText(/neither a valid Solana public key nor transaction signature/i)).toBeVisible({ timeout: 15_000 });
});
