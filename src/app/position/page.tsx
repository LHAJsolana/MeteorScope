import { ToolPage } from "@/components/tool-page";

export default function PositionAnalyzerPage() {
  return (
    <ToolPage
      kind="position"
      title="Position Inspection"
      description="Paste a Meteora DLMM position address to inspect active range, bin boundaries, token composition, fees and evidence."
      label="Position address"
      placeholder="Enter a Meteora DLMM position address"
    />
  );
}
