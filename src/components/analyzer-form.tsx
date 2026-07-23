"use client";

import { useState } from "react";

type AnalyzeResponse = {
  ok: boolean;
  data?: { type: string; route?: string; reason?: string };
  error?: { code?: string; message: string; retryable?: boolean };
  requestId?: string;
};

const typeLabels: Record<string, string> = {
  wallet: "Solana wallet address",
  position: "Meteora DLMM position address",
  pool: "Meteora DLMM pool address",
  transaction: "Solana transaction signature"
};

export function AnalyzerForm() {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<{ title: string; message: string; retryable?: boolean; requestId?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const value = String(new FormData(form).get("input") ?? "").trim();
    setError(null);
    if (!value) {
      setStatus("");
      setError({ title: "Input required", message: "Paste a wallet, Meteora position, Meteora pool, or transaction signature." });
      return;
    }
    setLoading(true);
    setStatus("Identifying account type...");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: value })
      });
      const body = (await response.json()) as AnalyzeResponse;
      setLoading(false);
      if (body.ok && body.data?.route) {
        setStatus(`Detected: ${typeLabels[body.data.type] ?? body.data.type}. Opening report...`);
        window.setTimeout(() => {
          window.location.href = body.data?.route ?? "/";
        }, 150);
      } else {
        setStatus("");
        setError({
          title: body.error?.code === "RATE_LIMITED" ? "Rate limit reached" : "Could not identify this input",
          message: body.data?.reason ?? body.error?.message ?? "Paste a wallet, Meteora position, Meteora pool, or transaction signature.",
          retryable: body.error?.retryable,
          requestId: body.requestId
        });
      }
    } catch {
      setLoading(false);
      setStatus("");
      setError({ title: "Analyzer request failed", message: "The request could not complete. Check system status and retry.", retryable: true });
    }
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-[var(--line)] bg-black/25 p-3 sm:p-4">
      <label htmlFor="analyzer" className="mb-2 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
        Universal analyzer
      </label>
      <div className="grid gap-3">
        <input
          id="analyzer"
          name="input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Wallet, position, pool or transaction signature"
          autoComplete="off"
          className="focus-ring min-h-12 w-full min-w-0 rounded-md border border-[var(--line)] bg-[#070b12] px-3 text-xs text-slate-100 placeholder:text-slate-500 sm:text-sm"
        />
        <button className="focus-ring min-h-12 rounded-md bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 disabled:cursor-wait disabled:opacity-70" disabled={loading}>
          {loading ? "Analyzing" : "Analyze"}
        </button>
      </div>
      {status ? <p className="mt-3 text-sm text-[var(--muted)]" aria-live="polite">{status}</p> : null}
      {error ? (
        <div className="mt-3 rounded-md border border-rose-400/40 bg-rose-950/20 p-3 text-sm" role="alert" aria-live="assertive">
          <p className="font-semibold text-rose-200">{error.title}</p>
          <p className="mt-1 text-rose-100">{error.message}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">{error.retryable ? "Retrying may help if an upstream provider is temporarily unavailable." : "Retry after correcting the input."}</p>
          {error.requestId ? <p className="mt-1 text-xs text-[var(--muted)]">Request ID: {error.requestId}</p> : null}
          <a href="/status" className="mt-2 inline-block text-slate-200 underline">Check system status</a>
        </div>
      ) : null}
    </form>
  );
}
