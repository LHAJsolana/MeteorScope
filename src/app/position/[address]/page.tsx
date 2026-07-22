import { ErrorState, PositionReport } from "@/components/ui";
import { analyzePosition } from "@/lib/meteora/analysis";

export default async function PositionPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  let analysis;
  let message = "";
  try {
    analysis = await analyzePosition(address);
  } catch (error) {
    message = error instanceof Error ? error.message : "Unable to analyze position.";
  }
  return <main className="mx-auto max-w-6xl px-4 py-8">{analysis ? <PositionReport analysis={analysis} /> : <ErrorState title="Position Analysis Unavailable" message={message} />}</main>;
}
