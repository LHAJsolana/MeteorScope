import { ErrorState, TxReport } from "@/components/ui";
import { analyzeTransaction } from "@/lib/solana/transactions";

export default async function TxPage({ params }: { params: Promise<{ signature: string }> }) {
  const { signature } = await params;
  let analysis;
  let message = "";
  try {
    analysis = await analyzeTransaction(signature);
  } catch (error) {
    message = error instanceof Error ? error.message : "Unable to analyze transaction.";
  }
  return <main className="mx-auto max-w-6xl px-4 py-8">{analysis ? <TxReport analysis={analysis} /> : <ErrorState title="Transaction Analysis Unavailable" message={message} />}</main>;
}
