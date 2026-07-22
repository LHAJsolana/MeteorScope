import { createRequire } from "node:module";
import { env } from "@/lib/env";

const require = createRequire(import.meta.url);
const dlmmPackage = require("@meteora-ag/dlmm") as { IDL: unknown; LBCLMM_PROGRAM_IDS: Record<string, string> };
const IDL = dlmmPackage.IDL;
const LBCLMM_PROGRAM_IDS = dlmmPackage.LBCLMM_PROGRAM_IDS;

const curatedDescriptionRows: [number, { name: string; description: string }][] = [
  [6001, { name: "InvalidBinId", description: "The transaction supplied a bin ID that the DLMM program rejected." }],
  [6002, { name: "InvalidInput", description: "The DLMM program rejected one or more instruction inputs." }],
  [6003, { name: "ExceededAmountSlippageTolerance", description: "The DLMM program reported that the amount result exceeded the submitted slippage tolerance." }],
  [6004, { name: "ExceededBinSlippageTolerance", description: "The DLMM program reported that the active/bin movement exceeded the submitted bin slippage tolerance." }],
  [6007, { name: "ZeroLiquidity", description: "The liquidity operation produced or supplied zero liquidity." }],
  [6009, { name: "BinArrayNotFound", description: "A required bin array was not found for the requested operation." }],
  [6010, { name: "InvalidTokenMint", description: "The supplied token mint did not match the pool or instruction expectations." }],
  [6012, { name: "PairInsufficientLiquidity", description: "The pool did not have enough liquidity across the loaded bins for the requested swap." }],
  [6042, { name: "PoolDisabled", description: "The pool status disallows the requested action." }],
  [6070, { name: "UnsupportedMintExtension", description: "A Token-2022 mint extension is not supported by the requested DLMM path." }],
  [6077, { name: "MissingRemainingAccountForTransferHook", description: "A Token-2022 transfer hook required extra accounts that were not supplied." }],
  [6088, { name: "InvalidPositionOwner", description: "The supplied position owner was invalid or mismatched." }],
  [6089, { name: "InvalidPoolAddress", description: "The position or instruction supplied a pool address that did not match expected DLMM state." }]
];
const curatedDescriptions = new Map<number, { description: string; checks: string[] }>(
  curatedDescriptionRows.map(([code, row]) => [code, { description: row.description, checks: defaultChecks(row.name) }])
);

type IdlError = { code: number; name: string; msg?: string };
type IdlInstruction = { name: string; discriminator?: number[]; accounts?: unknown[] };

const idlObject = IDL as unknown as { errors?: IdlError[]; instructions?: IdlInstruction[] };
const idlErrors = new Map<number, IdlError>((idlObject.errors ?? []).map((error) => [error.code, error]));
const instructionByDiscriminator = new Map<string, { name: string; accountCount: number }>(
  (idlObject.instructions ?? [])
    .filter((instruction) => instruction.discriminator?.length)
    .map((instruction) => [Buffer.from(instruction.discriminator ?? []).toString("hex"), { name: instruction.name, accountCount: instruction.accounts?.length ?? 0 }])
);

export function getMeteoraProgramIds() {
  const ids = Object.values(LBCLMM_PROGRAM_IDS).map((key) => key.toString());
  return [...new Set(ids)];
}

export function currentDlmmProgramId() {
  const key = LBCLMM_PROGRAM_IDS[env.SOLANA_CLUSTER as keyof typeof LBCLMM_PROGRAM_IDS] ?? LBCLMM_PROGRAM_IDS["mainnet-beta"];
  return key.toString();
}

export function mapDlmmErrorCode(code: number) {
  const idlError = idlErrors.get(code);
  if (!idlError) return null;
  const curated = curatedDescriptions.get(code);
  return {
    code,
    name: idlError.name,
    description: curated?.description ?? idlError.msg ?? `Meteora DLMM custom error ${code}.`,
    officialMeaning: idlError.msg ?? idlError.name,
    suggestedChecks: curated?.checks ?? defaultChecks(idlError.name)
  };
}

export function decodeMeteoraInstruction(data: string) {
  const bytes = Buffer.from(data, "base64");
  if (bytes.length < 8) return { decodedName: null, status: "malformed" as const };
  const discriminator = bytes.subarray(0, 8).toString("hex");
  const match = instructionByDiscriminator.get(discriminator);
  if (!match) return { decodedName: null, status: "unknown" as const };
  return { decodedName: match.name, status: "decoded" as const };
}

export function errorCoverage() {
  return { mappedErrors: idlErrors.size, decodedInstructions: instructionByDiscriminator.size };
}

function defaultChecks(name: string) {
  if (name.toLowerCase().includes("slippage")) return ["Refresh the quote and verify current active bin before constructing the transaction."];
  if (name.toLowerCase().includes("position")) return ["Verify the supplied position owner, position account and pool relationship."];
  if (name.toLowerCase().includes("token")) return ["Verify token account mints, token program IDs and Token-2022 remaining accounts."];
  if (name.toLowerCase().includes("bin")) return ["Verify required bin arrays and bin IDs for the current active range."];
  return ["Compare the supplied accounts and instruction parameters with the current DLMM SDK and on-chain pool state."];
}
