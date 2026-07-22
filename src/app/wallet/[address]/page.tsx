import { ErrorState, WalletReport } from "@/components/ui";
import { analyzeWallet } from "@/lib/meteora/analysis";

export default async function WalletPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  let analysis;
  let message = "";
  try {
    analysis = await analyzeWallet(address);
  } catch (error) {
    message = error instanceof Error ? error.message : "Unable to analyze wallet.";
  }
  return <main className="mx-auto max-w-6xl px-4 py-8">{analysis ? <WalletReport analysis={analysis} /> : <ErrorState title="Wallet Analysis Unavailable" message={message} />}</main>;
}
