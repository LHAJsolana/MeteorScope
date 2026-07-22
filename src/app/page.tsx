import Link from "next/link";
import { AnalyzerForm } from "@/components/analyzer-form";
import { Badge, Panel } from "@/components/ui";
import { env } from "@/lib/env";
import manifest from "../../docs/live-smoke-manifest.json";

export default function Home() {
  const examples = manifest.cases.filter((item) => ["wallet", "position", "pool", "failed_transaction"].includes(item.kind));
  const hrefFor = (kind: string, value: string) => {
    if (kind === "wallet") return `/wallet/${value}`;
    if (kind === "position") return `/position/${value}`;
    if (kind === "pool") return `/pool/${value}`;
    return `/tx/${value}`;
  };
  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge>Public Beta</Badge>
            <Badge>Read-only DLMM analytics</Badge>
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">
            Understand your Meteora liquidity. Diagnose what failed.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--muted)]">
            Analyze DLMM positions, inspect liquidity ranges and translate failed Meteora transactions into evidence-backed technical reports.
          </p>
          <p className="mt-4 max-w-2xl text-sm text-[var(--accent-2)]">
            Public Beta - Read-only analysis. Results may be incomplete when RPC or Meteora data is unavailable.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-[var(--muted)]">
            <Link className="underline" href="/api/readiness">System status</Link>
            <Link className="underline" href={env.GITHUB_REPOSITORY_URL}>GitHub</Link>
            <Link className="underline" href={env.ISSUE_REPORT_URL}>Report an issue</Link>
          </div>
        </div>
        <div className="self-end">
          <AnalyzerForm />
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-5 px-4 py-8 md:grid-cols-2">
        <Panel title="LP Mode">
          <p className="text-sm text-[var(--muted)]">Wallet, position and pool reports use Solana RPC plus the official Meteora DLMM SDK. Amounts are raw integer values unless decimals are verified.</p>
        </Panel>
        <Panel title="Dev Mode">
          <p className="text-sm text-[var(--muted)]">Transaction diagnostics fetch real RPC metadata, detect DLMM program interaction and map only verified custom errors.</p>
        </Panel>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8">
        <Panel title="Try Verified Public Examples">
          <p className="mb-4 text-sm text-[var(--muted)]">
            Verified on {manifest.verificationDate}. These open real analysis routes; live blockchain state may have changed since verification.
          </p>
          <div className="grid gap-3 md:grid-cols-4">
            {examples.map((item) => (
              <Link key={item.value} href={hrefFor(item.kind, item.value)} className="rounded border border-[var(--line)] p-3 hover:border-[var(--accent)]">
                <strong className="capitalize">{item.kind.replace("_", " ")}</strong>
                <p className="mt-2 break-all text-xs text-[var(--muted)]">{item.value}</p>
              </Link>
            ))}
          </div>
        </Panel>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8">
        <Panel title="Example Report Preview">
          <Badge tone="warn">Example data - not live on-chain analysis.</Badge>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded border border-[var(--line)] p-3"><strong>Range</strong><p className="text-sm text-[var(--muted)]">Active bin inside displayed range.</p></div>
            <div className="rounded border border-[var(--line)] p-3"><strong>Boundary</strong><p className="text-sm text-[var(--muted)]">Distances shown in bins and derived percentages.</p></div>
            <div className="rounded border border-[var(--line)] p-3"><strong>Evidence</strong><p className="text-sm text-[var(--muted)]">Every report includes provenance and source labels.</p></div>
          </div>
        </Panel>
      </section>
      <section className="mx-auto grid max-w-6xl gap-5 px-4 py-8 md:grid-cols-3">
        <Panel title="Deterministic">
          <p className="text-sm text-[var(--muted)]">No AI is required. Health, ranges and diagnostics come from code and cited sources.</p>
        </Panel>
        <Panel title="Private-Key Free">
          <p className="text-sm text-[var(--muted)]">MeteorScope never asks for seed phrases, private keys or wallet signatures.</p>
        </Panel>
        <Panel title="Transparent">
          <p className="text-sm text-[var(--muted)]">Unsupported data is labeled unavailable, not silently replaced with fixtures.</p>
        </Panel>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8 text-sm text-[var(--muted)]">
        <Link className="underline" href="/methodology">Read the methodology</Link>
      </section>
    </main>
  );
}
