/**
 * Stellar / Soroban client
 * Replaces lib/aptos-client.ts
 *
 * Uses @stellar/stellar-sdk v12 with the Soroban contract client pattern.
 * All write operations require the caller to pass a `signTransaction` callback
 * (provided by Freighter or any WalletConnect-compatible Stellar wallet).
 */

import {
  Networks,
  Contract,
  SorobanRpc,
  TransactionBuilder,
  BASE_FEE,
  xdr,
  Address,
  nativeToScVal,
  scValToNative,
} from "@stellar/stellar-sdk";

// ─── Network config ──────────────────────────────────────────────────────────

const NETWORK = process.env.NEXT_PUBLIC_STELLAR_NETWORK === "MAINNET"
  ? Networks.PUBLIC
  : Networks.TESTNET;

const SOROBAN_RPC = process.env.NEXT_PUBLIC_STELLAR_SOROBAN_RPC
  || "https://soroban-testnet.stellar.org";

const HORIZON_URL = process.env.NEXT_PUBLIC_STELLAR_HORIZON_URL
  || "https://horizon-testnet.stellar.org";

export const server = new SorobanRpc.Server(SOROBAN_RPC, { allowHttp: false });

// ─── Contract IDs ─────────────────────────────────────────────────────────────

export const CONTRACT_IDS = {
  identity:       process.env.NEXT_PUBLIC_IDENTITY_CONTRACT_ID || "",
  matchRecord:    process.env.NEXT_PUBLIC_MATCH_RECORD_CONTRACT_ID || "",
  healthToken:    process.env.NEXT_PUBLIC_HEALTH_TOKEN_CONTRACT_ID || "",
  proofOfHonor:   process.env.NEXT_PUBLIC_PROOF_OF_HONOR_CONTRACT_ID || "",
  rewards:        process.env.NEXT_PUBLIC_REWARDS_CONTRACT_ID || "",
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DonorData {
  bloodType: string;
  tissueType: string;
  location: string;
  medicalDataHash: string;   // hex string / IPFS CID
  nameHash: string;          // hex string
}

export interface MatchData {
  donorId: string;           // Stellar account address (G...)
  recipientId: string;
  hlaCompatibilityScore: number;
  matchHash: string;         // hex SHA-256
  metadataUri: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Build, simulate, sign and submit a Soroban transaction.
 * `signTransaction` is injected by the wallet provider (Freighter etc.).
 */
async function invokeContract(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  senderAddress: string,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<string> {
  const contract = new Contract(contractId);
  const account = await server.getAccount(senderAddress);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  // Simulate first to get the soroban data / auth
  const simResult = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation failed: ${simResult.error}`);
  }

  const preparedTx = SorobanRpc.assembleTransaction(tx, simResult).build();
  const signedXdr = await signTransaction(preparedTx.toXDR());

  const response = await server.sendTransaction(
    TransactionBuilder.fromXDR(signedXdr, NETWORK),
  );

  // Poll for finality
  let status = response;
  while (
    status.status === "PENDING" ||
    status.status === "NOT_FOUND"
  ) {
    await new Promise((r) => setTimeout(r, 2000));
    // @ts-expect-error hash exists on SendTransactionResponse
    status = await server.getTransaction(status.hash);
  }

  if (status.status !== "SUCCESS") {
    throw new Error(`Transaction failed: ${JSON.stringify(status)}`);
  }

  // @ts-expect-error hash exists
  return status.hash as string;
}

// ─── Identity ─────────────────────────────────────────────────────────────────

export async function registerDonor(
  senderAddress: string,
  data: DonorData,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<string> {
  const args = [
    new Address(senderAddress).toScVal(),
    nativeToScVal(data.bloodType, { type: "string" }),
    nativeToScVal(data.tissueType, { type: "string" }),
    nativeToScVal(data.location, { type: "string" }),
    nativeToScVal(Buffer.from(data.medicalDataHash, "hex"), { type: "bytes" }),
    nativeToScVal(Buffer.from(data.nameHash, "hex"), { type: "bytes" }),
  ];
  return invokeContract(
    CONTRACT_IDS.identity, "register_donor", args, senderAddress, signTransaction,
  );
}

export async function registerPatient(
  senderAddress: string,
  data: Omit<DonorData, "tissueType"> & { neededTissueType: string; urgencyLevel: number },
  signTransaction: (xdr: string) => Promise<string>,
): Promise<string> {
  const args = [
    new Address(senderAddress).toScVal(),
    nativeToScVal(data.bloodType, { type: "string" }),
    nativeToScVal(data.neededTissueType, { type: "string" }),
    nativeToScVal(data.location, { type: "string" }),
    nativeToScVal(Buffer.from(data.medicalDataHash, "hex"), { type: "bytes" }),
    nativeToScVal(Buffer.from(data.nameHash, "hex"), { type: "bytes" }),
    nativeToScVal(data.urgencyLevel, { type: "u32" }),
  ];
  return invokeContract(
    CONTRACT_IDS.identity, "register_patient", args, senderAddress, signTransaction,
  );
}

export async function getDonorInfo(donorAddress: string): Promise<any> {
  const contract = new Contract(CONTRACT_IDS.identity);
  const account = await server.getAccount(donorAddress);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK,
  })
    .addOperation(
      contract.call("get_donor", new Address(donorAddress).toScVal()),
    )
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(sim)) return null;
  const result = (sim as SorobanRpc.Api.SimulateTransactionSuccessResponse).result;
  if (!result) return null;
  return scValToNative(result.retval);
}

export async function getPatientInfo(patientAddress: string): Promise<any> {
  const contract = new Contract(CONTRACT_IDS.identity);
  const account = await server.getAccount(patientAddress);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK,
  })
    .addOperation(
      contract.call("get_patient", new Address(patientAddress).toScVal()),
    )
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(sim)) return null;
  const result = (sim as SorobanRpc.Api.SimulateTransactionSuccessResponse).result;
  if (!result) return null;
  return scValToNative(result.retval);
}

// ─── Match Record ─────────────────────────────────────────────────────────────

export async function createMatch(
  oracleAddress: string,
  matchData: MatchData,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<string> {
  const args = [
    new Address(matchData.donorId).toScVal(),
    new Address(matchData.recipientId).toScVal(),
    nativeToScVal(matchData.hlaCompatibilityScore, { type: "u32" }),
    nativeToScVal(Buffer.from(matchData.matchHash, "hex"), { type: "bytes" }),
    nativeToScVal(matchData.metadataUri, { type: "string" }),
  ];
  return invokeContract(
    CONTRACT_IDS.matchRecord, "create_match", args, oracleAddress, signTransaction,
  );
}

export async function donorApproveMatch(
  donorAddress: string,
  matchId: number,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<string> {
  const args = [nativeToScVal(matchId, { type: "u64" })];
  return invokeContract(
    CONTRACT_IDS.matchRecord, "donor_approve", args, donorAddress, signTransaction,
  );
}

export async function recipientApproveMatch(
  recipientAddress: string,
  matchId: number,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<string> {
  const args = [nativeToScVal(matchId, { type: "u64" })];
  return invokeContract(
    CONTRACT_IDS.matchRecord, "recipient_approve", args, recipientAddress, signTransaction,
  );
}

// ─── Rewards ──────────────────────────────────────────────────────────────────

export async function claimMatchReward(
  donorAddress: string,
  matchId: number,
  signTransaction: (xdr: string) => Promise<string>,
): Promise<string> {
  const args = [nativeToScVal(matchId, { type: "u64" })];
  return invokeContract(
    CONTRACT_IDS.rewards, "claim_reward", args, donorAddress, signTransaction,
  );
}

// ─── Explorer helpers ─────────────────────────────────────────────────────────

export function getExplorerUrl(txHash: string): string {
  const network = NETWORK === Networks.PUBLIC ? "" : "?network=testnet";
  return `https://stellar.expert/explorer/testnet/tx/${txHash}${network}`;
}

export function getAccountExplorerUrl(address: string): string {
  const net = NETWORK === Networks.PUBLIC ? "public" : "testnet";
  return `https://stellar.expert/explorer/${net}/account/${address}`;
}

export default {
  registerDonor,
  registerPatient,
  createMatch,
  donorApproveMatch,
  recipientApproveMatch,
  claimMatchReward,
  getDonorInfo,
  getPatientInfo,
  getExplorerUrl,
  getAccountExplorerUrl,
};
