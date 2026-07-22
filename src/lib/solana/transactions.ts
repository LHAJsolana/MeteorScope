import type { ConfirmedTransactionMeta } from "@solana/web3.js";
import { PublicKey } from "@solana/web3.js";
import { env } from "@/lib/env";
import { baseProvenance } from "@/lib/api/response";
import { decodeMeteoraInstruction, getMeteoraProgramIds, mapDlmmErrorCode } from "@/lib/meteora/programs";
import { getConnection } from "@/lib/solana/connection";
import { amountDifference, formatRawAmount } from "@/lib/solana/tokens";
import { isLikelyTransactionSignature } from "@/lib/solana/validation";
import { withRetry } from "@/lib/utils/retry";
import type { BalanceChange, DecodedInstruction, DiagnosticFinding, EvidenceItem, TransactionAnalysis } from "@/lib/types";

type CompiledInstructionLike = { programIdIndex: number; accountKeyIndexes?: number[]; accounts?: number[]; data: string; stackHeight?: number | null };
type InnerInstructionGroup = { index: number; instructions: CompiledInstructionLike[] };

export async function analyzeTransaction(signature: string): Promise<TransactionAnalysis> {
  if (!isLikelyTransactionSignature(signature)) return invalidTransaction(signature);

  const connection = getConnection("confirmed");
  const tx = await withRetry(() =>
    connection.getTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0
    })
  );

  if (!tx) return notFoundTransaction(signature);

  const accounts = resolvedAccountKeys(tx.transaction.message.staticAccountKeys, tx.meta?.loadedAddresses);
  const writable = writableAccountSet(tx.transaction.message.staticAccountKeys.length, tx.meta?.loadedAddresses?.writable.length ?? 0);
  const logs = sanitizeLogs(tx.meta?.logMessages ?? []);
  const evidence: EvidenceItem[] = [];
  const instructions = buildInstructionHierarchy(tx.transaction.message.compiledInstructions as unknown as CompiledInstructionLike[], innerInstructions(tx.meta), accounts, evidence);
  const programIds = getMeteoraProgramIds();
  const hasMeteora = accounts.some((account) => programIds.includes(account));
  const err = tx.meta?.err ?? null;
  const customError = extractCustomError(logs);
  const mappedError = customError ? mapDlmmErrorCode(customError.decimal) : null;
  const failedIndex = failedInstructionIndex(err);

  logs.forEach((log, index) => {
    if (log.includes("Program log:") || log.includes("custom program error")) {
      evidence.push({ id: `log_line_${index}`, type: "log", label: `Log line ${index}`, value: log });
    }
  });
  if (customError) {
    evidence.push({ id: `program_error_${customError.decimal}`, type: "error", label: "Meteora DLMM custom error", value: `${customError.decimal}` });
  }
  if (failedIndex !== null) {
    evidence.push({ id: `failed_instruction_${failedIndex}`, type: "instruction", label: "Failed instruction", value: `${failedIndex}` });
  }

  const balanceChanges = buildBalanceChanges(accounts, writable, tx.meta, evidence);
  const findings = buildFindings(signature, hasMeteora, err, mappedError, customError?.decimal ?? null, failedIndex, evidence);
  const meteoraInstructions = instructions.filter((instruction) => programIds.includes(instruction.programId));

  return {
    signature,
    status: err ? "failed" : "succeeded",
    meteoraInteraction: hasMeteora ? "detected" : "not_detected",
    slot: tx.slot,
    blockTime: tx.blockTime ?? null,
    fee: tx.meta?.fee ?? null,
    failedInstructionIndex: failedIndex,
    findings,
    evidence,
    instructions,
    balanceChanges,
    decodingCoverage: {
      meteoraDecoded: meteoraInstructions.filter((instruction) => instruction.decodeStatus === "decoded").length,
      meteoraTotal: meteoraInstructions.length
    },
    logs,
    accounts,
    provenance: baseProvenance({ valueKind: "direct" })
  };
}

function invalidTransaction(signature: string): TransactionAnalysis {
  const evidence: EvidenceItem[] = [{ id: "invalid_signature_shape", type: "error", label: "Signature validation", value: signature.slice(0, 120) }];
  return {
    signature,
    status: "invalid",
    meteoraInteraction: "unknown",
    findings: [{
      id: "INVALID_SIGNATURE",
      title: "Invalid transaction signature",
      severity: "error",
      confidence: "CONFIRMED",
      explanation: "The submitted value is not a base58 Solana transaction signature.",
      evidence: [],
      evidenceIds: ["invalid_signature_shape"],
      suggestedChecks: ["Submit a Solana transaction signature, not an address."]
    }],
    evidence,
    instructions: [],
    balanceChanges: [],
    decodingCoverage: { meteoraDecoded: 0, meteoraTotal: 0 },
    logs: [],
    accounts: [],
    provenance: baseProvenance({ valueKind: "direct" })
  };
}

function notFoundTransaction(signature: string): TransactionAnalysis {
  return {
    signature,
    status: "not_found",
    meteoraInteraction: "unknown",
    findings: [{
      id: "TRANSACTION_NOT_FOUND",
      title: "Transaction not found",
      severity: "warning",
      confidence: "CONFIRMED",
      explanation: "The configured RPC did not return this transaction. It may be too old for the endpoint or the signature may not exist.",
      evidence: [],
      evidenceIds: [],
      suggestedChecks: ["Try a dedicated archival RPC endpoint if this is an older transaction."]
    }],
    evidence: [],
    instructions: [],
    balanceChanges: [],
    decodingCoverage: { meteoraDecoded: 0, meteoraTotal: 0 },
    logs: [],
    accounts: [],
    provenance: baseProvenance({ valueKind: "direct" })
  };
}

function resolvedAccountKeys(staticKeys: PublicKey[], loaded?: { writable: PublicKey[]; readonly: PublicKey[] }) {
  return [...staticKeys, ...(loaded?.writable ?? []), ...(loaded?.readonly ?? [])].map((key) => key.toBase58());
}

function writableAccountSet(staticCount: number, loadedWritableCount: number) {
  const writable = new Set<number>();
  for (let index = 0; index < staticCount + loadedWritableCount; index += 1) writable.add(index);
  return writable;
}

function innerInstructions(meta: ConfirmedTransactionMeta | null | undefined): InnerInstructionGroup[] {
  return (meta?.innerInstructions ?? []) as unknown as InnerInstructionGroup[];
}

function buildInstructionHierarchy(outer: CompiledInstructionLike[], inner: InnerInstructionGroup[], accounts: string[], evidence: EvidenceItem[]) {
  const instructions: DecodedInstruction[] = [];
  outer.forEach((instruction, index) => instructions.push(decodeInstruction(`ix_${index}`, index, null, null, 0, instruction, accounts, evidence)));
  inner.forEach((group) => {
    group.instructions.forEach((instruction, innerIndex) => {
      instructions.push(decodeInstruction(`ix_${group.index}_${innerIndex}`, group.index, innerIndex, group.index, 1, instruction, accounts, evidence));
    });
  });
  return instructions;
}

function decodeInstruction(id: string, index: number, innerIndex: number | null, parentIndex: number | null, depth: number, instruction: CompiledInstructionLike, accounts: string[], evidence: EvidenceItem[]): DecodedInstruction {
  const programId = accounts[instruction.programIdIndex] ?? "unresolved";
  const accountIndexes = instruction.accounts ?? instruction.accountKeyIndexes ?? [];
  const involved = accountIndexes.map((accountIndex) => accounts[accountIndex] ?? `unresolved:${accountIndex}`);
  const isMeteora = getMeteoraProgramIds().includes(programId);
  const decoded = isMeteora ? decodeMeteoraInstruction(instruction.data) : { decodedName: null, status: "unknown" as const };
  evidence.push({ id, type: "instruction", label: `Instruction ${id}`, value: `${programId} ${decoded.decodedName ?? decoded.status}` });
  return {
    id,
    index,
    innerIndex,
    parentIndex,
    depth,
    programId,
    programName: isMeteora ? "Meteora DLMM" : programId,
    accounts: involved,
    data: instruction.data,
    decodedName: decoded.decodedName,
    decodeStatus: decoded.status
  };
}

function buildBalanceChanges(accounts: string[], writable: Set<number>, meta: ConfirmedTransactionMeta | null | undefined, evidence: EvidenceItem[]): BalanceChange[] {
  if (!meta) return [];
  const changes: BalanceChange[] = [];
  meta.preBalances.forEach((pre, index) => {
    const post = meta.postBalances[index];
    if (post === undefined || pre === post) return;
    const rawDelta = `${post - pre}`;
    const amountDelta = formatRawAmount(rawDelta.replace("-", ""), 9);
    const display = `${rawDelta.startsWith("-") ? "-" : ""}${amountDelta ?? rawDelta} SOL`;
    const change = { id: `sol_balance_${index}`, account: accounts[index] ?? `unresolved:${index}`, rawDelta, amountDelta, display, kind: "SOL" as const, writable: writable.has(index), note: index === 0 ? "Fee payer balance includes transaction fee impact." : undefined };
    changes.push(change);
    evidence.push({ id: change.id, type: "balance", label: "SOL balance change", value: `${change.account} ${change.display}` });
  });

  const preToken = new Map<string, { amount: string; decimals: number; owner?: string; mint: string }>();
  for (const balance of meta.preTokenBalances ?? []) {
    preToken.set(`${balance.accountIndex}:${balance.mint}`, { amount: balance.uiTokenAmount.amount, decimals: balance.uiTokenAmount.decimals, owner: balance.owner, mint: balance.mint });
  }
  for (const balance of meta.postTokenBalances ?? []) {
    const key = `${balance.accountIndex}:${balance.mint}`;
    const before = preToken.get(key) ?? { amount: "0", decimals: balance.uiTokenAmount.decimals, owner: balance.owner, mint: balance.mint };
    const rawDelta = amountDifference(balance.uiTokenAmount.amount, before.amount);
    if (rawDelta === "0") continue;
    const unsigned = rawDelta.startsWith("-") ? rawDelta.slice(1) : rawDelta;
    const amountDelta = formatRawAmount(unsigned, balance.uiTokenAmount.decimals);
    const symbol = balance.mint.slice(0, 4);
    const display = `${rawDelta.startsWith("-") ? "-" : ""}${amountDelta ?? rawDelta} ${symbol}`;
    const change = {
      id: `token_balance_${balance.accountIndex}_${balance.mint}`,
      account: accounts[balance.accountIndex] ?? `unresolved:${balance.accountIndex}`,
      owner: balance.owner ?? before.owner ?? null,
      mint: balance.mint,
      symbol,
      rawDelta,
      amountDelta,
      display,
      kind: "SPL_TOKEN" as const,
      writable: writable.has(balance.accountIndex),
      note: balance.owner ? undefined : "Owner data unavailable from RPC token balance metadata."
    };
    changes.push(change);
    evidence.push({ id: change.id, type: "balance", label: "Token balance change", value: `${change.account} ${change.display}` });
  }
  return changes.slice(0, 200);
}

function buildFindings(signature: string, hasMeteora: boolean, err: unknown, mappedError: ReturnType<typeof mapDlmmErrorCode>, customCode: number | null, failedIndex: number | null, evidence: EvidenceItem[]): DiagnosticFinding[] {
  if (!hasMeteora) {
    return [{
      id: "NON_METEORA_TRANSACTION",
      title: "No confirmed DLMM program interaction",
      severity: "info",
      confidence: "CONFIRMED",
      explanation: "The transaction account list does not include the confirmed Meteora DLMM program ID.",
      evidence: [],
      evidenceIds: evidence.filter((item) => item.type === "instruction").slice(0, 3).map((item) => item.id),
      suggestedChecks: ["Use this report as a generic Solana transaction overview; no Meteora-specific diagnosis applies."]
    }];
  }
  if (!err) {
    return [{
      id: "METEORA_TRANSACTION_SUCCEEDED",
      title: "Meteora DLMM transaction succeeded",
      severity: "info",
      confidence: "CONFIRMED",
      explanation: "The transaction interacted with the DLMM program and RPC metadata reports no error.",
      evidence: [],
      evidenceIds: evidence.filter((item) => item.type === "instruction").slice(0, 5).map((item) => item.id),
      suggestedChecks: ["No failure diagnosis is needed for this transaction."]
    }];
  }
  if (mappedError) {
    const evidenceIds = [`program_error_${mappedError.code}`, failedIndex === null ? "" : `failed_instruction_${failedIndex}`].filter(Boolean);
    return [{
      id: `DLMM_${mappedError.name}`,
      title: mappedError.name,
      severity: "error",
      confidence: "CONFIRMED",
      explanation: mappedError.description,
      evidence: [{ label: "Custom program error", value: `${mappedError.code}` }],
      evidenceIds,
      suggestedChecks: mappedError.suggestedChecks
    }];
  }
  return [{
    id: "UNKNOWN_METEORA_ERROR",
    title: "Unknown Meteora failure",
    severity: "error",
    confidence: "UNKNOWN",
    explanation: `Transaction ${signature} failed after interacting with DLMM, but MeteorScope does not have enough verified evidence to diagnose it responsibly.`,
    evidence: customCode ? [{ label: "Custom program error", value: `${customCode}` }] : [],
    evidenceIds: customCode ? [`program_error_${customCode}`] : [],
    suggestedChecks: ["Inspect the failed instruction accounts, DLMM logs and current SDK compatibility."]
  }];
}

function sanitizeLogs(logs: string[]) {
  return logs.slice(0, env.MAX_TRANSACTION_LOGS).map((line) => line.slice(0, env.MAX_TRANSACTION_LOG_LINE_LENGTH));
}

function extractCustomError(logs: string[]) {
  for (const log of logs) {
    const match = /custom program error: 0x([0-9a-f]+)/i.exec(log);
    if (match?.[1]) return { hex: match[1], decimal: Number.parseInt(match[1], 16) };
  }
  return null;
}

function failedInstructionIndex(err: unknown) {
  if (!err || typeof err !== "object") return null;
  const instructionError = (err as { InstructionError?: unknown }).InstructionError;
  return Array.isArray(instructionError) && typeof instructionError[0] === "number" ? instructionError[0] : null;
}

export function isMeteoraProgram(key: string | PublicKey) {
  const value = typeof key === "string" ? key : key.toBase58();
  return getMeteoraProgramIds().includes(value);
}
