import { Panel } from "@/components/ui";

export default function AboutPage() {
  return (
    <main className="mx-auto grid max-w-4xl gap-5 px-4 py-8">
      <Panel title="About MeteorScope">
        <p className="text-[var(--muted)]">MeteorScope is an independent read-only analytics and diagnostics platform for Meteora DLMM on Solana. It is not an official Meteora product.</p>
      </Panel>
      <Panel title="Privacy">
        <p className="text-[var(--muted)]">Wallet addresses and transactions are public blockchain data. The app does not require seed phrases, private keys or wallet connection for public analysis.</p>
      </Panel>
    </main>
  );
}
