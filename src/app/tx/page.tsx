import { ToolPage } from "@/components/tool-page";

export default function TransactionAnalyzerPage() {
  return (
    <ToolPage
      kind="tx"
      title="Failed Tx Diagnostics"
      description="Paste a Solana transaction signature to inspect deterministic Meteora DLMM diagnostics, decoded instructions, logs and evidence."
      label="Transaction signature"
      placeholder="Enter a Solana transaction signature"
    />
  );
}
