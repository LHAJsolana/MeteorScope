import DLMM, { createProgram, wrapPosition, type LbPosition, type Opt } from "@meteora-ag/dlmm";
import { PublicKey } from "@solana/web3.js";
import { env } from "@/lib/env";
import { getConnection } from "@/lib/solana/connection";

export function dlmmOpt(): Opt {
  const cluster = env.SOLANA_CLUSTER === "devnet" || env.SOLANA_CLUSTER === "localhost" ? env.SOLANA_CLUSTER : "mainnet-beta";
  return { cluster };
}

export async function createDlmm(poolAddress: PublicKey) {
  return DLMM.create(getConnection(), poolAddress, dlmmOpt());
}

export async function discoverPositionPool(positionAddress: PublicKey) {
  const connection = getConnection();
  const account = await connection.getAccountInfo(positionAddress, "confirmed");
  if (!account) throw new Error("Position account not found");
  const program = createProgram(connection, { ...dlmmOpt(), programId: new PublicKey(account.owner) });
  const wrapped = wrapPosition(program, positionAddress, account);
  return wrapped.lbPair();
}

export async function getPositionByAddress(positionAddress: PublicKey): Promise<LbPosition> {
  const poolAddress = await discoverPositionPool(positionAddress);
  const dlmm = await createDlmm(poolAddress);
  return dlmm.getPosition(positionAddress);
}
