import { Panel } from "@/components/ui";

export default function MethodologyPage() {
  return (
    <main className="mx-auto grid max-w-4xl gap-5 px-4 py-8">
      <Panel title="Methodology">
        <p className="text-[var(--muted)]">MeteorScope classifies inputs, reads public Solana accounts and transactions, and derives range state from active bin versus lower and upper position bins. Health is conservative and does not predict profit.</p>
      </Panel>
      <Panel title="AI Boundary">
        <p className="text-[var(--muted)]">AI is disabled in this MVP. Blockchain data, balances, calculations and transaction diagnoses come from deterministic code and cited sources.</p>
      </Panel>
    </main>
  );
}
