import Link from "next/link";
import { Badge, Panel } from "@/components/ui";

export default function StatusPage() {
  return (
    <main className="px-3 py-6 sm:px-4 lg:px-7">
      <Panel title="System Status">
        <div className="mb-5 flex flex-wrap gap-2">
          <Badge>Public Beta</Badge>
          <Badge>Read-only</Badge>
        </div>
        <h1 className="text-3xl font-semibold">System Status</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          MeteorScope separates lightweight process health from production dependency readiness. Use readiness before sharing reports if RPC or data availability looks degraded.
        </p>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <Link className="focus-ring rounded-lg border border-[var(--line)] bg-black/20 p-4 hover:border-[var(--accent)]" href="/api/health">
            <strong>Health endpoint</strong>
            <p className="mt-2 text-sm text-[var(--muted)]">Process liveness and release metadata.</p>
          </Link>
          <Link className="focus-ring rounded-lg border border-[var(--line)] bg-black/20 p-4 hover:border-[var(--accent)]" href="/api/readiness">
            <strong>Readiness endpoint</strong>
            <p className="mt-2 text-sm text-[var(--muted)]">RPC, Meteora Data API, rate limiting, cache mode and monitoring configuration.</p>
          </Link>
        </div>
        <Link href="/" className="mt-6 inline-block text-sm text-[var(--muted)] underline">Back to overview</Link>
      </Panel>
    </main>
  );
}
