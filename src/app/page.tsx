import Link from "next/link";
import { AnalyzerForm } from "@/components/analyzer-form";
import { Badge, Panel } from "@/components/ui";
import { env } from "@/lib/env";
import manifest from "../../docs/live-smoke-manifest.json";

export default function Home() {
  const examples = manifest.cases.filter((item) => ["wallet", "position", "pool", "failed_transaction"].includes(item.kind));
  const bars = [22, 31, 28, 44, 58, 72, 64, 43, 37, 46, 52, 48, 39, 34, 29, 24, 19, 16];
  const poolBars = [8, 10, 13, 16, 22, 28, 43, 63, 74, 67, 51, 39, 30, 24, 19, 15, 12, 10, 8, 7];
  const hrefFor = (kind: string, value: string) => {
    if (kind === "wallet") return `/wallet/${value}`;
    if (kind === "position") return `/position/${value}`;
    if (kind === "pool") return `/pool/${value}`;
    return `/tx/${value}`;
  };

  return (
    <main>
      <section className="px-3 py-6 sm:px-4 lg:px-7">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_360px]">
          <Panel title="Command Center">
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(360px,420px)]">
              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge>Public Beta</Badge>
                  <Badge>Read-only DLMM analytics</Badge>
                </div>
                <h1 className="mt-5 max-w-3xl text-3xl font-semibold leading-tight xl:text-4xl">
                  Understand your Meteora liquidity. Diagnose what failed.
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                  Analyze DLMM positions, inspect liquidity ranges and translate failed Meteora transactions into evidence-backed technical reports.
                </p>
                <p className="mt-3 max-w-2xl text-sm text-[var(--accent-2)]">
                  Public Beta - Read-only analysis. Results may be incomplete when RPC or Meteora data is unavailable.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {[
                    ["Routes", "4"],
                    ["Cluster", "mainnet"],
                    ["Mode", "read-only"],
                    ["Reports", "live"]
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0 rounded-lg border border-[var(--line-soft)] bg-black/20 p-3">
                      <p className="text-[11px] uppercase text-[var(--muted)]">{label}</p>
                      <p className="mt-1 text-base font-semibold">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap gap-4 text-sm text-[var(--muted)]">
                  <Link className="underline" href="/api/readiness">System status</Link>
                  <Link className="underline" href={env.GITHUB_REPOSITORY_URL}>GitHub</Link>
                  <Link className="underline" href={env.ISSUE_REPORT_URL}>Report an issue</Link>
                </div>
              </div>
              <div id="analyze">
                <AnalyzerForm />
                <div className="mt-4 rounded-lg border border-[var(--line)] bg-black/20 p-4">
                  <h2 className="text-sm font-semibold">How To Use MeteorScope</h2>
                  <ol className="mt-3 grid gap-2 text-sm text-[var(--muted)]">
                    <li>1. Paste a wallet, position, pool, or transaction.</li>
                    <li>2. MeteorScope retrieves live Meteora and Solana data.</li>
                    <li>3. Review the deterministic report and evidence.</li>
                  </ol>
                </div>
                <div className="mt-4 grid gap-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Verified examples</p>
                  {examples.map((item) => (
                    <Link key={item.value} href={hrefFor(item.kind, item.value)} className="focus-ring rounded-md border border-[var(--line)] bg-black/20 px-3 py-2 text-sm hover:border-[var(--accent)]">
                      Try verified {item.kind === "failed_transaction" ? "failed transaction" : item.kind}
                    </Link>
                  ))}
                  <p className="text-xs text-[var(--muted)]">Verified on {manifest.verificationDate}. Live blockchain state may have changed.</p>
                </div>
              </div>
            </div>
          </Panel>
          <Panel title="System Readiness">
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-xs text-[var(--muted)]">Network</p><p className="mt-1 text-xl font-semibold">mainnet-beta</p></div>
              <div><p className="text-xs text-[var(--muted)]">RPC</p><p className="mt-1 text-xl font-semibold">primary + fallback</p></div>
              <div><p className="text-xs text-[var(--muted)]">Rate limiting</p><p className="mt-1 text-xl font-semibold">distributed</p></div>
              <div><p className="text-xs text-[var(--muted)]">Mode</p><p className="mt-1 text-xl font-semibold">read-only</p></div>
            </div>
            <div className="mt-5 flex h-20 items-end gap-1 border-b border-[var(--line)] pb-2">
              {bars.map((height, index) => <span key={index} className="bar w-full rounded-t-sm" style={{ height: `${height}%` }} />)}
            </div>
          </Panel>
        </div>
      </section>

      <section className="grid gap-4 px-3 py-2 sm:px-4 lg:grid-cols-2 lg:px-7">
        <Panel title="Position Inspection">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Position Range</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Active bin, boundaries and derived health are labeled from live report data.</p>
            </div>
            <Badge tone="good">In Range</Badge>
          </div>
          <div className="relative flex h-44 items-end gap-1 border-b border-[var(--line)] bg-[linear-gradient(180deg,transparent_0,transparent_32%,rgba(255,255,255,.035)_33%,transparent_34%,transparent_65%,rgba(255,255,255,.035)_66%,transparent_67%)] pb-2">
            <div className="absolute bottom-2 left-[44%] top-5 w-[31%] rounded border border-emerald-400/50 bg-emerald-400/5" />
            {bars.concat(bars.slice(0, 8)).map((height, index) => <span key={index} className="bar relative z-10 w-full rounded-t-sm" style={{ height: `${height + 8}%` }} />)}
          </div>
          <div className="mt-4 grid grid-cols-4 gap-3 text-sm">
            <div><p className="text-xs text-[var(--muted)]">Liquidity</p><p>Tracked</p></div>
            <div><p className="text-xs text-[var(--muted)]">Boundary</p><p>Measured</p></div>
            <div><p className="text-xs text-[var(--muted)]">Fees</p><p>SDK</p></div>
            <div><p className="text-xs text-[var(--muted)]">Warnings</p><p>Shown</p></div>
          </div>
        </Panel>
        <Panel title="Pool Explorer">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">SOL / USDC style pool view</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Liquidity distribution, bin step, active price and token provenance.</p>
            </div>
            <Badge>Meteora DLMM</Badge>
          </div>
          <div className="flex h-44 items-end gap-1 border-b border-[var(--line)] pb-2">
            {poolBars.map((height, index) => <span key={index} className="bar w-full rounded-t-sm" style={{ height: `${height}%` }} />)}
          </div>
          <div className="mt-4 grid grid-cols-4 gap-3 text-sm">
            <div><p className="text-xs text-[var(--muted)]">TVL</p><p>API</p></div>
            <div><p className="text-xs text-[var(--muted)]">Volume</p><p>API</p></div>
            <div><p className="text-xs text-[var(--muted)]">Fee tier</p><p>SDK</p></div>
            <div><p className="text-xs text-[var(--muted)]">Bins</p><p>Bounded</p></div>
          </div>
        </Panel>
      </section>

      <section className="grid gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[minmax(0,1fr)_330px] lg:px-7">
        <Panel title="Failed Transaction Diagnostics">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[var(--muted)]"><tr><th className="py-2">Signature</th><th>Error</th><th>Program</th><th>Evidence</th></tr></thead>
              <tbody>
                {[
                  ["5TMy9e...", "SlippageToleranceExceeded", "Meteora DLMM", "View"],
                  ["3m98...", "InsufficientLiquidity", "Meteora DLMM", "View"],
                  ["2gHd...", "BinArrayNotInitialized", "Meteora DLMM", "View"]
                ].map((row) => (
                  <tr key={row[0]} className="border-t border-[var(--line)]">
                    {row.map((cell, index) => <td key={`${row[0]}-${cell}`} className={`py-3 ${index === 1 ? "text-rose-300" : ""}`}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Evidence">
          <div className="grid gap-3 text-xs">
            <div className="flex justify-between gap-4"><span className="text-[var(--muted)]">Simulation</span><span>RPC metadata</span></div>
            <div className="flex justify-between gap-4"><span className="text-[var(--muted)]">Program</span><span>Meteora DLMM</span></div>
            <div className="flex justify-between gap-4"><span className="text-[var(--muted)]">Instruction</span><span>Decoded when known</span></div>
            <div className="flex justify-between gap-4"><span className="text-[var(--muted)]">Logs</span><span>Truncated safely</span></div>
          </div>
        </Panel>
      </section>

      <section id="examples" className="px-3 py-4 sm:px-4 lg:px-7">
        <Panel title="Try Verified Public Examples">
          <p className="mb-4 text-sm text-[var(--muted)]">
            Verified on {manifest.verificationDate}. These open real analysis routes; live blockchain state may have changed since verification.
          </p>
          <div className="grid gap-3 md:grid-cols-4">
            {examples.map((item) => (
              <Link key={item.value} href={hrefFor(item.kind, item.value)} className="rounded-lg border border-[var(--line)] bg-black/20 p-3 hover:border-[var(--accent)]">
                <strong className="capitalize">{item.kind.replace("_", " ")}</strong>
                <p className="mt-2 break-all text-xs text-[var(--muted)]">{item.value}</p>
              </Link>
            ))}
          </div>
        </Panel>
      </section>

      <section className="grid gap-4 px-3 py-4 sm:px-4 md:grid-cols-2 lg:grid-cols-5 lg:px-7">
        <Panel title="LP Mode">
          <p className="text-sm text-[var(--muted)]">Wallet, position and pool reports use Solana RPC plus the official Meteora DLMM SDK. Amounts are raw integer values unless decimals are verified.</p>
        </Panel>
        <Panel title="Dev Mode">
          <p className="text-sm text-[var(--muted)]">Transaction diagnostics fetch real RPC metadata, detect DLMM program interaction and map only verified custom errors.</p>
        </Panel>
        <Panel title="Example Report Preview">
          <Badge tone="warn">Example data - not live on-chain analysis.</Badge>
        </Panel>
        <Panel title="Private-Key Free">
          <p className="text-sm text-[var(--muted)]">MeteorScope never asks for seed phrases, private keys or wallet signatures.</p>
        </Panel>
        <Panel title="Transparent">
          <p className="text-sm text-[var(--muted)]">Unsupported data is labeled unavailable, not silently replaced with fixtures.</p>
        </Panel>
      </section>
      <section className="px-3 py-4 text-sm text-[var(--muted)] sm:px-4 lg:px-7">
        <Link className="underline" href="/methodology">Read the methodology</Link>
      </section>
    </main>
  );
}
