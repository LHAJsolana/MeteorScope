import { ToolPage } from "@/components/tool-page";

export default function PoolAnalyzerPage() {
  return (
    <ToolPage
      kind="pool"
      title="Pool Explorer"
      description="Paste a Meteora DLMM pool address to inspect active bin context, token metadata, liquidity window and Data API coverage."
      label="Pool address"
      placeholder="Enter a Meteora DLMM pool address"
    />
  );
}
