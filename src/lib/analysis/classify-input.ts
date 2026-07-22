import { PublicKey } from "@solana/web3.js";
import DLMM, { createProgram, wrapPosition } from "@meteora-ag/dlmm";
import { getConnection } from "@/lib/solana/connection";
import { isLikelyTransactionSignature, parsePublicKey } from "@/lib/solana/validation";
import { dlmmOpt } from "@/lib/meteora/client";

export type InputClassification =
  | { type: "transaction"; input: string; route: string }
  | { type: "wallet"; input: string; route: string }
  | { type: "pool"; input: string; route: string }
  | { type: "position"; input: string; route: string }
  | { type: "unsupported"; input: string; reason: string };

export async function classifyInput(input: string): Promise<InputClassification> {
  const value = input.trim();
  if (value.length > 120) return { type: "unsupported", input: value, reason: "Input is too long." };
  if (isLikelyTransactionSignature(value)) return { type: "transaction", input: value, route: `/tx/${value}` };

  const key = parsePublicKey(value);
  if (!key) return { type: "unsupported", input: value, reason: "Input is neither a valid Solana public key nor transaction signature." };

  const connection = getConnection();
  const account = await connection.getAccountInfo(key, "confirmed");
  if (!account) return { type: "wallet", input: value, route: `/wallet/${value}` };

  try {
    await DLMM.create(connection, key, dlmmOpt());
    return { type: "pool", input: value, route: `/pool/${value}` };
  } catch {
    try {
      const program = createProgram(connection, { ...dlmmOpt(), programId: new PublicKey(account.owner) });
      const wrapped = wrapPosition(program, key, account);
      wrapped.lbPair();
      return { type: "position", input: value, route: `/position/${value}` };
    } catch {
      return { type: "wallet", input: value, route: `/wallet/${value}` };
    }
  }
}
