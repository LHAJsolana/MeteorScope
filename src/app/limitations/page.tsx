import { Panel } from "@/components/ui";

export default function LimitationsPage() {
  return (
    <main className="mx-auto grid max-w-4xl gap-5 px-4 py-8">
      <Panel title="Limitations">
        <ul className="list-disc space-y-2 pl-5 text-[var(--muted)]">
          <li>No swaps, deposits, withdrawals, fee claims, rebalancing or signing are implemented.</li>
          <li>USD totals are not calculated unless returned by the official Data API and attributed.</li>
          <li>Transaction decoding is intentionally limited to account/log evidence and verified DLMM error mappings.</li>
          <li>RPC providers may omit old transaction history or rate-limit public endpoints.</li>
        </ul>
      </Panel>
    </main>
  );
}
