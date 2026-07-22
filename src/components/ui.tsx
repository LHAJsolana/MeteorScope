import Link from "next/link";
import { truncateAddress } from "@/lib/solana/validation";
import type { BinLiquidityPoint, DiagnosticFinding, PositionAnalysis, PoolAnalysis, TransactionAnalysis, WalletAnalysis } from "@/lib/types";

export function Shell({ children }: { children: React.ReactNode }) {
  const nav = [
    ["Overview", "/"],
    ["Wallet Analysis", "/#analyze"],
    ["Position Inspection", "/#examples"],
    ["Pool Explorer", "/#examples"],
    ["Failed Tx Diagnostics", "/#examples"],
    ["Methodology Guide", "/methodology"],
    ["Status", "/api/readiness"],
    ["About", "/about"]
  ];
  return (
    <div className="app-shell">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[#090d15]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-wide">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-[var(--accent)] text-sm font-black text-white">M</span>
              <span>MeteorScope</span>
            </Link>
            <Badge>Public Beta</Badge>
            <span className="hidden text-xs text-[var(--muted)] md:inline">Read-only analysis</span>
          </div>
          <div className="hidden items-center gap-4 text-xs text-[var(--muted)] md:flex">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Live</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[var(--warn)]" /> Cached</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-slate-500" /> Partial</span>
          </div>
          <div className="flex gap-3 text-sm text-[var(--muted)]">
            <Link href="/methodology">Methodology</Link>
            <Link href="/limitations">Limits</Link>
          </div>
        </nav>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="hidden min-h-[calc(100vh-57px)] border-r border-[var(--line)] bg-[#090d15]/60 px-3 py-5 md:block">
          <div className="space-y-6">
            <div>
              <p className="px-3 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">Analysis</p>
              <div className="mt-2 grid gap-1">
                {nav.slice(0, 5).map(([label, href]) => (
                  <Link key={label} href={href} className="rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
                    {label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="px-3 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">Reference</p>
              <div className="mt-2 grid gap-1">
                {nav.slice(5).map(([label, href]) => (
                  <Link key={label} href={href} className="rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>
        <div className="min-w-0">
          {children}
          <footer className="px-4 py-10 text-sm text-[var(--muted)] lg:px-7">
            Independent open-source tool. Not affiliated with or endorsed by Meteora unless explicitly confirmed.
          </footer>
        </div>
      </div>
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "bad" }) {
  const toneClass = {
    neutral: "border-slate-500/40 text-slate-200",
    good: "border-emerald-400/50 text-emerald-200",
    warn: "border-yellow-300/50 text-yellow-100",
    bad: "border-rose-400/50 text-rose-200"
  }[tone];
  return <span className={`inline-flex items-center rounded-md border px-2 py-1 text-xs leading-none ${toneClass}`}>{children}</span>;
}

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="soft-panel rounded-lg p-4">
      <h2 className="mb-4 text-sm font-semibold text-slate-100">{title}</h2>
      {children}
    </section>
  );
}

export function KeyValue({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} className="min-w-0">
          <dt className="text-[11px] uppercase text-[var(--muted)]">{row.label}</dt>
          <dd className="break-words text-sm text-slate-100">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function TokenLabel({ token }: { token?: { symbol: string; mint: string; program: string; metadataSource: string } }) {
  if (!token) return <>Unavailable</>;
  return (
    <span>
      {token.symbol} <span className="text-[var(--muted)]">({truncateAddress(token.mint, 4)}, {token.program}, {token.metadataSource})</span>
    </span>
  );
}

export function BinChart({ bins, activeBinId, lowerBinId, upperBinId }: { bins: BinLiquidityPoint[]; activeBinId?: number; lowerBinId?: number; upperBinId?: number }) {
  const sampled = bins.length > 80 ? bins.filter((_, index) => index % Math.ceil(bins.length / 80) === 0) : bins;
  const max = sampled.reduce((largest, bin) => Math.max(largest, Number.parseFloat(bin.liquidity || "0")), 1);
  return (
    <div>
      {bins.length > sampled.length ? <p className="mb-2 text-xs text-[var(--muted)]">Bins sampled for display; table data remains exact for returned bins.</p> : null}
      <div className="flex h-40 items-end gap-1 overflow-x-auto border-b border-[var(--line)] bg-[linear-gradient(180deg,transparent_0,transparent_24%,rgba(255,255,255,.035)_25%,transparent_26%,transparent_49%,rgba(255,255,255,.035)_50%,transparent_51%,transparent_74%,rgba(255,255,255,.035)_75%,transparent_76%)] pb-2">
        {sampled.map((bin) => {
          const height = Math.max(4, Math.round((Number.parseFloat(bin.liquidity || "0") / max) * 140));
          const boundary = bin.binId === lowerBinId || bin.binId === upperBinId;
          const active = bin.binId === activeBinId;
          return (
            <div
              key={bin.binId}
              title={`Bin ${bin.binId} liquidity ${bin.liquidity}`}
              className={`w-3 shrink-0 rounded-t-sm ${active ? "bg-[var(--accent-2)]" : boundary ? "bg-rose-300" : "bar"}`}
              style={{ height }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function PositionReport({ analysis }: { analysis: PositionAnalysis }) {
  return (
    <div className="grid gap-5">
      <Panel title="Position">
        <div className="mb-4 flex flex-wrap gap-2">
          <Badge tone={analysis.state === "ACTIVE" ? "good" : analysis.state.startsWith("OUT") ? "bad" : "warn"}>{analysis.state}</Badge>
          <Badge>SDK-derived</Badge>
        </div>
        <KeyValue
          rows={[
            { label: "Position", value: analysis.address },
            { label: "Owner", value: analysis.owner },
            { label: "Pool", value: <Link className="underline" href={`/pool/${analysis.poolAddress}`}>{analysis.poolAddress}</Link> },
            { label: "Token X", value: <TokenLabel token={analysis.tokenX} /> },
            { label: "Token Y", value: <TokenLabel token={analysis.tokenY} /> },
            { label: "Range", value: `${analysis.lowerBinId} to ${analysis.upperBinId}` },
            { label: "Active bin", value: analysis.activeBinId },
            { label: "Active price", value: analysis.activePrice ?? "Unavailable" },
            { label: "Token X amount", value: analysis.composition.tokenXAmount?.display ?? analysis.composition.totalXAmountRaw },
            { label: "Token Y amount", value: analysis.composition.tokenYAmount?.display ?? analysis.composition.totalYAmountRaw }
          ]}
        />
        <p className="mt-4 text-sm text-[var(--muted)]">{analysis.composition.percentageUnavailableReason}</p>
      </Panel>
      <Panel title="Fees And Rewards">
        <KeyValue
          rows={[
            { label: "Swap fee X", value: analysis.fees.feeX?.display ?? analysis.fees.feeXRaw },
            { label: "Swap fee Y", value: analysis.fees.feeY?.display ?? analysis.fees.feeYRaw },
            { label: "Reward 1", value: analysis.rewards.rewardOne?.display ?? `${analysis.rewards.rewardOneRaw} raw` },
            { label: "Reward 2", value: analysis.rewards.rewardTwo?.display ?? `${analysis.rewards.rewardTwoRaw} raw` },
            { label: "Fee source", value: analysis.fees.source },
            { label: "Reward source", value: analysis.rewards.source }
          ]}
        />
      </Panel>
      <Panel title="Range And Health">
        <KeyValue
          rows={[
            { label: "Bins to lower", value: analysis.boundaryDistance.binsToLower },
            { label: "Bins to upper", value: analysis.boundaryDistance.binsToUpper },
            { label: "Pct to lower", value: analysis.boundaryDistance.pctToLower ?? "Unavailable" },
            { label: "Pct to upper", value: analysis.boundaryDistance.pctToUpper ?? "Unavailable" },
            { label: "Health score", value: `${analysis.health.score}/100` },
            { label: "Explanation", value: analysis.health.explanation }
          ]}
        />
      </Panel>
      <Panel title="Liquidity Bins">
        <BinChart bins={analysis.bins} activeBinId={analysis.activeBinId} lowerBinId={analysis.lowerBinId} upperBinId={analysis.upperBinId} />
      </Panel>
      <Panel title="Scenario Simulator">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[var(--muted)]"><tr><th className="py-2">Scenario</th><th>Target bin</th><th>State</th></tr></thead>
            <tbody>{analysis.scenarios.map((scenario) => <tr key={scenario.label} className="border-t border-[var(--line)]"><td className="py-2">{scenario.label}</td><td>{scenario.estimatedTargetBin}</td><td>{scenario.state}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">Hypothetical simulation - not a price forecast or guaranteed outcome.</p>
      </Panel>
    </div>
  );
}

export function WalletReport({ analysis }: { analysis: WalletAnalysis }) {
  return (
    <div className="grid gap-5">
      <Panel title="Wallet Overview">
        <KeyValue rows={[
          { label: "Wallet", value: analysis.address },
          { label: "Positions", value: analysis.totalPositionCount },
          { label: "Active", value: analysis.activeCount },
          { label: "Near boundary", value: analysis.partiallyActiveCount },
          { label: "Out of range", value: analysis.outOfRangeCount }
        ]} />
      </Panel>
      {analysis.pools.map((pool) => (
        <Panel key={pool.poolAddress} title={`Pool ${truncateAddress(pool.poolAddress)}`}>
          <div className="grid gap-3">
            {pool.positions.map((position) => (
              <Link key={position.address} href={`/position/${position.address}`} className="rounded border border-[var(--line)] p-3 hover:border-[var(--accent)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{truncateAddress(position.address, 8)}</span>
                  <Badge>{position.state}</Badge>
                </div>
                <p className="mt-1 text-sm text-[var(--muted)]">Range {position.lowerBinId} to {position.upperBinId}; active {position.activeBinId}</p>
              </Link>
            ))}
          </div>
        </Panel>
      ))}
    </div>
  );
}

export function PoolReport({ analysis }: { analysis: PoolAnalysis }) {
  return (
    <div className="grid gap-5">
      <Panel title="Pool Intelligence">
        <KeyValue rows={[
          { label: "Pool", value: analysis.address },
          { label: "Token X mint", value: analysis.tokenXMint },
          { label: "Token Y mint", value: analysis.tokenYMint },
          { label: "Token X", value: <TokenLabel token={analysis.tokenX} /> },
          { label: "Token Y", value: <TokenLabel token={analysis.tokenY} /> },
          { label: "Active bin", value: analysis.activeBinId },
          { label: "Active price", value: analysis.activePrice },
          { label: "Bin step", value: analysis.binStep ?? "Unavailable" },
          { label: "Base fee", value: analysis.feeInfo?.baseFeeRatePercentage ?? "Unavailable" },
          { label: "Data API", value: analysis.dataApi ? "Available" : "Unavailable or not returned" }
        ]} />
      </Panel>
      <Panel title="Active Bin Window">
        <BinChart bins={analysis.bins} activeBinId={analysis.activeBinId} />
      </Panel>
    </div>
  );
}

export function TxReport({ analysis }: { analysis: TransactionAnalysis }) {
  return (
    <div className="grid gap-5">
      <Panel title="Transaction Diagnostic">
        <div className="mb-4 flex flex-wrap gap-2">
          <Badge tone={analysis.status === "succeeded" ? "good" : analysis.status === "failed" ? "bad" : "warn"}>{analysis.status}</Badge>
          <Badge>{analysis.meteoraInteraction}</Badge>
        </div>
        <KeyValue rows={[
          { label: "Signature", value: analysis.signature },
          { label: "Slot", value: analysis.slot ?? "Unavailable" },
          { label: "Failed instruction", value: analysis.failedInstructionIndex ?? "None" },
          { label: "Fee lamports", value: analysis.fee ?? "Unavailable" }
        ]} />
      </Panel>
      <Panel title="Findings">
        <div className="grid gap-3">
          {analysis.findings.map((finding: DiagnosticFinding) => (
            <div key={finding.id} className="rounded border border-[var(--line)] p-3">
              <div className="flex flex-wrap gap-2"><strong>{finding.title}</strong><Badge>{finding.confidence}</Badge></div>
              <p className="mt-2 text-sm text-[var(--muted)]">{finding.explanation}</p>
              {finding.suggestedChecks?.length ? <p className="mt-2 text-sm">Suggested check: {finding.suggestedChecks.join(" ")}</p> : null}
              {finding.evidenceIds?.length ? <p className="mt-2 text-xs text-[var(--muted)]">Evidence IDs: {finding.evidenceIds.join(", ")}</p> : null}
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Instruction Hierarchy">
        <div className="mb-3 text-sm text-[var(--muted)]">Decoded {analysis.decodingCoverage.meteoraDecoded} of {analysis.decodingCoverage.meteoraTotal} Meteora instructions.</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[var(--muted)]"><tr><th className="py-2">ID</th><th>Program</th><th>Decoded</th><th>Accounts</th></tr></thead>
            <tbody>{analysis.instructions.map((ix) => <tr key={ix.id} className="border-t border-[var(--line)]"><td className="py-2">{ix.id}</td><td>{truncateAddress(ix.programId, 5)}</td><td>{ix.decodedName ?? ix.decodeStatus}</td><td>{ix.accounts.length}</td></tr>)}</tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Balance Changes">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[var(--muted)]"><tr><th className="py-2">Account</th><th>Kind</th><th>Delta</th><th>Note</th></tr></thead>
            <tbody>{analysis.balanceChanges.map((change) => <tr key={change.id} className="border-t border-[var(--line)]"><td className="py-2">{truncateAddress(change.account, 6)}</td><td>{change.kind}</td><td>{change.display}</td><td>{change.note ?? ""}</td></tr>)}</tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Evidence">
        <div className="grid gap-2 text-xs">
          {analysis.evidence.map((item) => <div key={item.id} className="rounded border border-[var(--line)] p-2"><strong>{item.id}</strong> {item.label}: <span className="text-[var(--muted)]">{item.value}</span></div>)}
        </div>
      </Panel>
      <Panel title="Program Logs">
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-xs text-slate-200">{analysis.logs.join("\n") || "No logs returned."}</pre>
      </Panel>
    </div>
  );
}

export function ErrorState({ title, message }: { title: string; message: string }) {
  return (
    <Panel title={title}>
      <p className="text-[var(--muted)]">{message}</p>
    </Panel>
  );
}
