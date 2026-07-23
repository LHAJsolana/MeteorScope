"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type AnalyzerKind = "wallet" | "position" | "pool" | "tx";

type DirectAnalyzerFormProps = {
  kind: AnalyzerKind;
  label: string;
  placeholder: string;
  example: string;
  exampleLabel: string;
};

const routePrefix: Record<AnalyzerKind, string> = {
  wallet: "/wallet",
  position: "/position",
  pool: "/pool",
  tx: "/tx"
};

const noun: Record<AnalyzerKind, string> = {
  wallet: "wallet address",
  position: "Meteora DLMM position address",
  pool: "Meteora DLMM pool address",
  tx: "transaction signature"
};

export function DirectAnalyzerForm({ kind, label, placeholder, example, exampleLabel }: DirectAnalyzerFormProps) {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const value = String(new FormData(form).get("input") ?? "").trim();
    const nextDestination = `${routePrefix[kind]}/${encodeURIComponent(value)}`;
    setError("");
    if (!value) {
      setStatus("");
      setError(`Paste a ${noun[kind]} before running analysis.`);
      window.setTimeout(() => errorRef.current?.focus(), 0);
      return;
    }
    if (value.length > 120) {
      setStatus("");
      setError("Input is too long. Check that you pasted only the address or signature.");
      window.setTimeout(() => errorRef.current?.focus(), 0);
      return;
    }
    setLoading(true);
    setStatus(`Opening ${label.toLowerCase()} report...`);
    window.location.href = nextDestination;
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-[var(--line)] bg-black/25 p-3 sm:p-4">
      <label htmlFor={`${kind}-analyzer`} className="mb-2 block text-sm font-medium text-slate-100">
        {label}
      </label>
      <p className="mb-3 text-xs text-[var(--muted)]">Read-only analysis. MeteorScope never asks for wallet signatures, seed phrases or private keys.</p>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_150px]">
        <input
          id={`${kind}-analyzer`}
          name="input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="focus-ring min-h-12 min-w-0 rounded-md border border-[var(--line)] bg-[#070b12] px-3 text-xs text-slate-100 placeholder:text-slate-500 sm:text-sm"
        />
        <button className="focus-ring min-h-12 rounded-md bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 disabled:cursor-wait disabled:opacity-70" disabled={loading}>
          {loading ? "Opening..." : "Analyze"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            setInput(example);
            setError("");
            setStatus(`${exampleLabel} loaded. Press Analyze to open the live report.`);
          }}
          className="focus-ring rounded-md border border-[var(--line)] px-3 py-2 text-sm text-slate-200 hover:border-[var(--accent)]"
        >
          {exampleLabel}
        </button>
        <Link href="/" className="focus-ring rounded-md border border-transparent px-3 py-2 text-sm text-[var(--muted)] underline">
          Back to overview
        </Link>
      </div>
      {status ? <p className="mt-3 text-sm text-[var(--accent-2)]" aria-live="polite">{status}</p> : null}
      {error ? (
        <div ref={errorRef} tabIndex={-1} className="mt-3 rounded-md border border-rose-400/40 bg-rose-950/20 p-3 text-sm" role="alert" aria-live="assertive">
          <p className="font-semibold text-rose-200">Input required</p>
          <p className="mt-1 text-rose-100">{error}</p>
          <Link href="/status" className="mt-2 inline-block text-slate-200 underline">Check system status</Link>
        </div>
      ) : null}
    </form>
  );
}
