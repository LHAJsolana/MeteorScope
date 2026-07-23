import Link from "next/link";
import { DirectAnalyzerForm } from "@/components/direct-analyzer-form";
import { Badge, Panel } from "@/components/ui";
import manifest from "../../docs/live-smoke-manifest.json";

type ToolKind = "wallet" | "position" | "pool" | "tx";

type ToolPageProps = {
  kind: ToolKind;
  title: string;
  description: string;
  label: string;
  placeholder: string;
};

const manifestKind: Record<ToolKind, string> = {
  wallet: "wallet",
  position: "position",
  pool: "pool",
  tx: "failed_transaction"
};

const exampleLabels: Record<ToolKind, string> = {
  wallet: "Try verified wallet",
  position: "Try verified position",
  pool: "Try verified pool",
  tx: "Try verified failed transaction"
};

export function ToolPage({ kind, title, description, label, placeholder }: ToolPageProps) {
  const example = manifest.cases.find((item) => item.kind === manifestKind[kind]);

  if (!example) throw new Error(`Missing verified example for ${kind}`);

  return (
    <main className="px-3 py-6 sm:px-4 lg:px-7">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel title={title}>
          <div className="mb-5 flex flex-wrap gap-2">
            <Badge>Public Beta</Badge>
            <Badge>Read-only</Badge>
            <Badge tone="good">Live route</Badge>
          </div>
          <h1 className="text-3xl font-semibold leading-tight">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">{description}</p>
          <div className="mt-5">
            <DirectAnalyzerForm kind={kind} label={label} placeholder={placeholder} example={example.value} exampleLabel={exampleLabels[kind]} />
          </div>
        </Panel>
        <Panel title="Verified Public Example">
          <p className="text-sm text-[var(--muted)]">
            Verified on {manifest.verificationDate}. This opens a real report route; live blockchain state may have changed since verification.
          </p>
          <Link href={`/${kind}/${example.value}`} className="focus-ring mt-4 block rounded-lg border border-[var(--line)] bg-black/20 p-3 hover:border-[var(--accent)]">
            <strong>{exampleLabels[kind]}</strong>
            <p className="mt-2 break-all text-xs text-[var(--muted)]">{example.value}</p>
          </Link>
          <Link href="/" className="mt-5 inline-block text-sm text-[var(--muted)] underline">Back to overview</Link>
        </Panel>
      </div>
    </main>
  );
}
