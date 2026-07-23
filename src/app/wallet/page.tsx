import { ToolPage } from "@/components/tool-page";

export default function WalletAnalyzerPage() {
  return (
    <ToolPage
      kind="wallet"
      title="Wallet Analysis"
      description="Paste a Solana wallet address to find supported Meteora DLMM positions, pool grouping, range state and report provenance."
      label="Wallet address"
      placeholder="Enter a Solana wallet address"
    />
  );
}
