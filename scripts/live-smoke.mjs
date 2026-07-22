const baseUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000";
const pageCases = [
  ["/", "homepage"],
  ["/methodology", "methodology"],
  ["/limitations", "limitations"]
];
const apiCases = [
  ["/api/health", "health"],
  ["/api/readiness", "readiness"],
  ["/api/pool/ARwi1S4DaiTG5DX7S4M4ZsrXqpMD1MrTmbu9ue2tpmEq", "pool"],
  ["/api/wallet/5e2qRc1DNEXmyxP8qwPwJhRWjef7usLyi7v5xjqLr5G7", "wallet"],
  ["/api/position/2UyHePeaQNunut6AGWtfQMJevT2F9V9ooGh1FUKi7bSu", "position"],
  ["/api/tx/5TMy9ewRbKK1Chca5vEqVxRfXDCqgN9QTogNdRYSeWjffsrJaLx37g5sdEJQcjG4PQ2dXuKDLQLoH969pkovc5WU", "failed tx"]
];

for (const [path, label] of pageCases) {
  const response = await fetch(`${baseUrl}${path}`);
  const text = await response.text();
  console.log(`${label}: ${response.status}`);
  if (!response.ok) process.exitCode = 1;
  if (label === "homepage" && (!text.includes("Public Beta") || !text.includes("Try Verified Public Examples"))) process.exitCode = 1;
}

for (const [path, label] of apiCases) {
  const response = await fetch(`${baseUrl}${path}`);
  const body = await response.json();
  console.log(`${label}: ${response.status} ok=${body.ok}`);
  if (!response.ok || !body.ok) process.exitCode = 1;
  if (!body.provenance && label !== "health") {
    console.error(`${label}: missing provenance`);
    process.exitCode = 1;
  }
  const serialized = JSON.stringify(body);
  if (serialized.includes("api-key=") || serialized.includes("Bearer ")) {
    console.error(`${label}: response appears to expose a secret-bearing value`);
    process.exitCode = 1;
  }
}

const invalid = await fetch(`${baseUrl}/api/analyze`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ input: "not solana" })
});
const invalidBody = await invalid.json();
console.log(`invalid input: ${invalid.status} ok=${invalidBody.ok}`);
if (!invalid.ok || invalidBody.data?.type !== "unsupported") process.exitCode = 1;
