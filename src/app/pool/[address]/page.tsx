import { ErrorState, PoolReport } from "@/components/ui";
import { analyzePool } from "@/lib/meteora/analysis";

export default async function PoolPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  let analysis;
  let message = "";
  try {
    analysis = await analyzePool(address);
  } catch (error) {
    message = error instanceof Error ? error.message : "Unable to analyze pool.";
  }
  return <main className="mx-auto max-w-6xl px-4 py-8">{analysis ? <PoolReport analysis={analysis} /> : <ErrorState title="Pool Analysis Unavailable" message={message} />}</main>;
}
