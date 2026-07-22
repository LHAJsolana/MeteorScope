"use client";

import { useState } from "react";

export function AnalyzerForm() {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setStatus("Validating input against Solana/RPC data...");
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input })
    });
    const body = (await response.json()) as { ok: boolean; data?: { type: string; route: string; reason?: string }; error?: { message: string } };
    setLoading(false);
    if (body.ok && body.data?.route) {
      setStatus(`Classified as ${body.data.type}. Opening report...`);
      window.location.href = body.data.route;
    } else {
      setStatus(body.data?.reason ?? body.error?.message ?? "Unable to classify input.");
    }
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-[var(--line)] bg-[var(--panel)] p-4">
      <label htmlFor="analyzer" className="mb-2 block text-sm text-[var(--muted)]">
        Universal analyzer
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="analyzer"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Wallet, position, pool or transaction signature"
          className="focus-ring min-h-12 flex-1 rounded-md border border-[var(--line)] bg-black/30 px-3 text-sm"
        />
        <button className="focus-ring rounded-md bg-[var(--accent)] px-5 py-3 font-semibold text-slate-950" disabled={loading}>
          {loading ? "Analyzing" : "Analyze"}
        </button>
      </div>
      {status ? <p className="mt-3 text-sm text-[var(--muted)]" aria-live="polite">{status}</p> : null}
    </form>
  );
}
