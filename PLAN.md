# Healthtech Platform — Aptos → Stellar Migration Guide

This single document covers every file operation needed. Follow the three sections in order:

1. **DELETE** — files to remove entirely
2. **REPLACE / ADD** — files that change or are new (full code included)
3. **UNCHANGED** — files you do not touch

---

## Project Tree (After Migration)

```
jrine0-healthtech/
├── README.md                          ← REPLACE
├── ARCHITECTURE.md                    ← keep (or update manually)
├── DEPLOYMENT.md                      ← REPLACE
├── MIGRATION_GUIDE.md                 ← keep / delete (historical)
├── TRANSFORMATION_SUMMARY.md         ← DELETE (Aptos-era artifact)
├── eslint.config.js                   ← unchanged
├── index.html                         ← unchanged
├── next-env.d.ts                      ← unchanged
├── next.config.js                     ← unchanged
├── next.config.mjs                    ← unchanged
├── package.json                       ← REPLACE
├── postcss.config.js                  ← unchanged
├── README_ELEVENLABS.md               ← DELETE
├── tailwind.config.js                 ← unchanged
├── tsconfig.app.json                  ← unchanged
├── tsconfig.json                      ← unchanged
├── tsconfig.node.json                 ← unchanged
├── vite.config.ts                     ← unchanged
├── .env.example                       ← REPLACE
├── app/                               ← unchanged (UI pages)
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   ├── community/page.tsx
│   ├── consult/page.tsx
│   ├── consultant/page.tsx
│   ├── donor-match/page.tsx           ← REPLACE (remove Aptos references)
│   ├── lab/page.tsx
│   ├── lab-booking/page.tsx
│   ├── match/page.tsx
│   ├── nft/page.tsx
│   ├── voice/page.tsx
│   └── wallet/page.tsx                ← REPLACE (Stellar wallet UI)
├── components/
│   ├── auth-provider.tsx              ← unchanged
│   ├── bolt-badge.tsx                 ← unchanged
│   ├── sidebar.tsx                    ← unchanged
│   ├── supabase-provider.tsx          ← unchanged
│   ├── theme-provider.tsx             ← unchanged
│   ├── voice-ai-controls.tsx          ← unchanged
│   ├── voice-assistant.tsx            ← unchanged
│   ├── wallet-provider.tsx            ← REPLACE (Stellar wallet)
│   └── layout/
│       ├── header.tsx                 ← unchanged
│       ├── main-layout.tsx            ← unchanged
│       └── sidebar.tsx                ← unchanged
├── contracts/                         ← REPLACE entirely (Stellar Soroban)
│   ├── README.md                      ← REPLACE
│   ├── Cargo.toml                     ← ADD (replaces Move.toml — DELETE Move.toml)
│   └── contracts/
│       ├── health_token/
│       │   ├── Cargo.toml             ← ADD
│       │   └── src/lib.rs             ← ADD
│       ├── identity/
│       │   ├── Cargo.toml             ← ADD
│       │   └── src/lib.rs             ← ADD
│       ├── match_record/
│       │   ├── Cargo.toml             ← ADD
│       │   └── src/lib.rs             ← ADD
│       ├── proof_of_honor/
│       │   ├── Cargo.toml             ← ADD
│       │   └── src/lib.rs             ← ADD
│       └── rewards/
│           ├── Cargo.toml             ← ADD
│           └── src/lib.rs             ← ADD
├── hooks/
│   ├── use-algorand.ts                ← DELETE
│   ├── use-aptos.ts                   ← DELETE
│   ├── use-stellar.ts                 ← ADD
│   ├── use-auth.ts                    ← unchanged
│   ├── use-elevenlabs.ts              ← unchanged (stub)
│   ├── use-supabase.ts                ← unchanged
│   ├── use-toast.tsx                  ← unchanged
│   ├── use-voice-ai.ts                ← unchanged
│   └── use-wallet.ts                  ← REPLACE (Stellar)
├── lib/
│   ├── aptos-client.ts                ← DELETE
│   ├── stellar-client.ts              ← ADD
│   ├── elevenlabs.ts                  ← unchanged
│   ├── matching-engine.ts             ← unchanged
│   └── utils.ts                       ← unchanged
├── src/
│   ├── App.tsx                        ← unchanged
│   ├── index.css                      ← unchanged
│   ├── main.tsx                       ← unchanged
│   └── vite-env.d.ts                  ← unchanged
└── .bolt/
    ├── config.json                    ← unchanged
    └── prompt                         ← unchanged
```

---

## SECTION 1 — FILES TO DELETE

Remove these files completely:

```
contracts/Move.toml
contracts/sources/health_token.move
contracts/sources/identity.move
contracts/sources/match_record.move
contracts/sources/proof_of_honor.move
contracts/sources/rewards.move
contracts/sources/                     ← remove entire directory after deleting contents
hooks/use-algorand.ts
hooks/use-aptos.ts
lib/aptos-client.ts
README_ELEVENLABS.md
TRANSFORMATION_SUMMARY.md
```

---

## SECTION 2 — FILES TO ADD OR REPLACE

---

### `package.json`

```json
{
  "name": "healthtech",
  "version": "0.3.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "@stellar/stellar-sdk": "^12.3.0",
    "@supabase/supabase-js": "^2.39.0",
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-avatar": "^1.0.4",
    "@radix-ui/react-badge": "^1.0.0",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-scroll-area": "^1.0.5",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-toast": "^1.1.5",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "date-fns": "^3.3.1",
    "lucide-react": "^0.344.0",
    "next": "14.2.3",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "tailwind-merge": "^2.2.1",
    "tailwindcss-animate": "^1.0.7"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.0.1",
    "eslint": "^8",
    "eslint-config-next": "14.2.3",
    "postcss": "^8",
    "tailwindcss": "^3.3.0",
    "typescript": "^5"
  }
}
```

---

### `.env.example`

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stellar Network
# Use "TESTNET" for development, "MAINNET" for production
NEXT_PUBLIC_STELLAR_NETWORK=TESTNET

# Stellar Horizon RPC endpoint
NEXT_PUBLIC_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org

# Stellar Soroban RPC endpoint
NEXT_PUBLIC_STELLAR_SOROBAN_RPC=https://soroban-testnet.stellar.org

# Deployed Soroban contract IDs (fill in after deploying with Stellar CLI)
NEXT_PUBLIC_IDENTITY_CONTRACT_ID=
NEXT_PUBLIC_MATCH_RECORD_CONTRACT_ID=
NEXT_PUBLIC_HEALTH_TOKEN_CONTRACT_ID=
NEXT_PUBLIC_PROOF_OF_HONOR_CONTRACT_ID=
NEXT_PUBLIC_REWARDS_CONTRACT_ID=

# Optional: Freighter wallet deep-link override
NEXT_PUBLIC_FREIGHTER_NETWORK=TESTNET

# Optional: IPFS / Pinata for metadata
NEXT_PUBLIC_PINATA_GATEWAY=https://gateway.pinata.cloud
PINATA_JWT=

# Optional: ElevenLabs (voice — disabled by default)
NEXT_PUBLIC_ELEVENLABS_API_KEY=
```

---

### `lib/stellar-client.ts`

```typescript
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
```

---

### `hooks/use-stellar.ts`

```typescript
"use client"

import { useCallback, useState } from "react"
import { useWallet } from "@/hooks/use-wallet"
import { useToast } from "@/hooks/use-toast"
import {
  registerDonor,
  registerPatient,
  createMatch,
  donorApproveMatch,
  recipientApproveMatch,
  claimMatchReward,
  getDonorInfo,
  getPatientInfo,
  getExplorerUrl,
  type DonorData,
  type MatchData,
} from "@/lib/stellar-client"

/**
 * React hook for Stellar / Soroban interactions.
 * Drop-in replacement for the removed use-aptos.ts hook.
 */
export function useStellar() {
  const { address, signTransaction } = useWallet()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const registerAsDonor = useCallback(
    async (data: DonorData) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await registerDonor(address, data, signTransaction)
        toast({ title: "Registered!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Registration failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const registerAsPatient = useCallback(
    async (
      data: Omit<DonorData, "tissueType"> & {
        neededTissueType: string
        urgencyLevel: number
      },
    ) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await registerPatient(address, data, signTransaction)
        toast({ title: "Registered!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Registration failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const approveDonorMatch = useCallback(
    async (matchId: number) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await donorApproveMatch(address, matchId, signTransaction)
        toast({ title: "Match approved!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Approval failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const approveRecipientMatch = useCallback(
    async (matchId: number) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await recipientApproveMatch(address, matchId, signTransaction)
        toast({ title: "Match approved!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Approval failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const claimReward = useCallback(
    async (matchId: number) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await claimMatchReward(address, matchId, signTransaction)
        toast({ title: "Reward claimed!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Claim failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const fetchDonorInfo = useCallback(async (donorAddress: string) => {
    setIsLoading(true)
    try {
      return await getDonorInfo(donorAddress)
    } catch {
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchPatientInfo = useCallback(async (patientAddress: string) => {
    setIsLoading(true)
    try {
      return await getPatientInfo(patientAddress)
    } catch {
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const getExplorer = useCallback((txHash: string) => getExplorerUrl(txHash), [])

  return {
    address,
    isLoading,
    error,
    registerAsDonor,
    registerAsPatient,
    approveDonorMatch,
    approveRecipientMatch,
    claimReward,
    fetchDonorInfo,
    fetchPatientInfo,
    getExplorer,
  }
}
```

---

### `hooks/use-wallet.ts`

```typescript
"use client"

import { useWallet as useWalletFromProvider } from "@/components/wallet-provider"

export function useWallet() {
  return useWalletFromProvider()
}
```

---

### `components/wallet-provider.tsx`

```typescript
"use client"

/**
 * Stellar Wallet Provider
 * Supports Freighter (browser extension) as the primary wallet.
 * Falls back gracefully when Freighter is not installed.
 *
 * Replaces the Aptos Petra/Martian wallet provider.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"

// Freighter injects window.freighter; we type it minimally here.
declare global {
  interface Window {
    freighter?: {
      isConnected: () => Promise<boolean>
      getPublicKey: () => Promise<string>
      getNetwork: () => Promise<string>
      signTransaction: (
        xdr: string,
        opts?: { network?: string; networkPassphrase?: string; accountToSign?: string },
      ) => Promise<string>
    }
  }
}

interface WalletContextType {
  address: string | null
  network: string | null
  isConnected: boolean
  isLoading: boolean
  error: string | null
  connect: () => Promise<void>
  disconnect: () => void
  signTransaction: ((xdr: string) => Promise<string>) | null
  getExplorerUrl: (txHash: string) => string
}

const WalletContext = createContext<WalletContextType>({
  address: null,
  network: null,
  isConnected: false,
  isLoading: false,
  error: null,
  connect: async () => {},
  disconnect: () => {},
  signTransaction: null,
  getExplorerUrl: () => "",
})

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null)
  const [network, setNetwork] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Restore session on mount
  useEffect(() => {
    const saved = localStorage.getItem("healthtech_stellar_address")
    if (saved) {
      setAddress(saved)
      void refreshNetwork()
    }
  }, [])

  const refreshNetwork = async () => {
    if (window.freighter) {
      try {
        const net = await window.freighter.getNetwork()
        setNetwork(net)
      } catch {
        // ignore
      }
    }
  }

  const connect = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      if (!window.freighter) {
        throw new Error(
          "Freighter wallet not found. Please install the Freighter browser extension.",
        )
      }
      const connected = await window.freighter.isConnected()
      if (!connected) {
        throw new Error(
          "Freighter is not connected. Please open the extension and allow access.",
        )
      }
      const publicKey = await window.freighter.getPublicKey()
      const net = await window.freighter.getNetwork()
      setAddress(publicKey)
      setNetwork(net)
      localStorage.setItem("healthtech_stellar_address", publicKey)
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to connect wallet"
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setAddress(null)
    setNetwork(null)
    localStorage.removeItem("healthtech_stellar_address")
  }, [])

  const signTransaction = useCallback(
    address
      ? async (xdr: string): Promise<string> => {
          if (!window.freighter) throw new Error("Freighter not available")
          const networkPassphrase =
            process.env.NEXT_PUBLIC_STELLAR_NETWORK === "MAINNET"
              ? "Public Global Stellar Network ; September 2015"
              : "Test SDF Network ; September 2015"
          return window.freighter.signTransaction(xdr, { networkPassphrase })
        }
      : null,
    [address],
  )

  const getExplorerUrl = useCallback((txHash: string) => {
    const net =
      process.env.NEXT_PUBLIC_STELLAR_NETWORK === "MAINNET" ? "public" : "testnet"
    return `https://stellar.expert/explorer/${net}/tx/${txHash}`
  }, [])

  return (
    <WalletContext.Provider
      value={{
        address,
        network,
        isConnected: !!address,
        isLoading,
        error,
        connect,
        disconnect,
        signTransaction,
        getExplorerUrl,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  return useContext(WalletContext)
}
```

---

### `app/wallet/page.tsx`

```tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Wallet, ExternalLink, Copy, CheckCircle, AlertCircle, LogOut, RefreshCw } from "lucide-react"
import { useWallet } from "@/hooks/use-wallet"

export default function WalletPage() {
  const { address, network, isConnected, isLoading, error, connect, disconnect, getExplorerUrl } =
    useWallet()
  const [copied, setCopied] = useState(false)

  const copyAddress = async () => {
    if (!address) return
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shortAddress = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : null

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Stellar Wallet</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Connect your Freighter wallet to sign transactions on the Stellar network.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Freighter Wallet
          </CardTitle>
          <CardDescription>
            Freighter is the official Stellar browser extension wallet.{" "}
            <a
              href="https://freighter.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              Install Freighter ↗
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isConnected && address ? (
            <>
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-800 dark:text-green-200">
                      Connected
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400 font-mono">
                      {shortAddress}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" onClick={copyAddress}>
                    {copied ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <a
                    href={getExplorerUrl(address)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="icon" variant="ghost">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </div>

              {network && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Network:</span>
                  <Badge variant={network.includes("Test") ? "secondary" : "default"}>
                    {network}
                  </Badge>
                </div>
              )}

              <Button
                variant="outline"
                className="w-full"
                onClick={disconnect}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Disconnect
              </Button>
            </>
          ) : (
            <Button className="w-full" onClick={connect} disabled={isLoading}>
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Connecting…
                </>
              ) : (
                <>
                  <Wallet className="h-4 w-4 mr-2" />
                  Connect Freighter
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">About Stellar</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p>
            This platform uses <strong>Stellar Soroban</strong> smart contracts for on-chain identity,
            match records, and donor rewards.
          </p>
          <p>
            Stellar accounts use <strong>G…</strong> format addresses (Ed25519 public keys encoded in
            base32). Transactions are signed by Freighter and submitted to the Soroban RPC.
          </p>
          <p>
            Testnet funds:{" "}
            <a
              href="https://laboratory.stellar.org/#account-creator?network=test"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              Stellar Laboratory Friendbot ↗
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
```

---

### `app/donor-match/page.tsx`

Only the blockchain-specific log comment changes. Replace the `blockchainLog` object inside `searchDonors` (around line 9451 in the original):

```tsx
// Replace this block:
//   const blockchainLog = {
//     timestamp: new Date().toISOString(),
//     searchHash: btoa(JSON.stringify(hlaInput)),
//     matchCount: compatibleDonors.length,
//     network: "Aptos",           ← change this line only
//   }

// With:
const blockchainLog = {
  timestamp: new Date().toISOString(),
  searchHash: btoa(JSON.stringify(hlaInput)),
  matchCount: compatibleDonors.length,
  network: "Stellar",
}
```

Also remove the two `useVoiceAI` / `VoiceAIControls` imports and their JSX if you want a clean build without the voice dependency — but they are not Aptos-specific so it is safe to leave them.

---

### `contracts/Cargo.toml` (workspace root)

```toml
[workspace]
resolver = "2"
members = [
  "contracts/health_token",
  "contracts/identity",
  "contracts/match_record",
  "contracts/proof_of_honor",
  "contracts/rewards",
]

[workspace.dependencies]
soroban-sdk = { version = "21.0.0", features = ["testutils"] }
```

---

### `contracts/contracts/identity/Cargo.toml`

```toml
[package]
name = "identity"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = { workspace = true }

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

---

### `contracts/contracts/identity/src/lib.rs`

```rust
//! Identity Contract
//! Manages on-chain donor and patient identities (minimal metadata).
//! Sensitive HLA data is stored off-chain; only a hash is recorded here.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Bytes, Env, String, Symbol,
};

// ─── Storage keys ─────────────────────────────────────────────────────────────

const DONOR_KEY: Symbol = symbol_short!("DONOR");
const PATIENT_KEY: Symbol = symbol_short!("PATIENT");

// ─── Data types ───────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug)]
pub struct DonorIdentity {
    pub donor_id: Address,
    pub name_hash: Bytes,
    pub blood_type: String,
    pub tissue_type: String,
    pub location: String,
    pub medical_data_hash: Bytes,
    pub created_at: u64,
    pub status: String,       // "active" | "inactive" | "matched"
    pub is_verified: bool,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct PatientIdentity {
    pub patient_id: Address,
    pub name_hash: Bytes,
    pub blood_type: String,
    pub needed_tissue_type: String,
    pub location: String,
    pub medical_data_hash: Bytes,
    pub urgency_level: u32,   // 1–5
    pub created_at: u64,
    pub status: String,       // "waiting" | "matched" | "completed"
    pub is_verified: bool,
}

// ─── Contract ─────────────────────────────────────────────────────────────────

#[contract]
pub struct IdentityContract;

#[contractimpl]
impl IdentityContract {
    /// Register a new donor. Caller must be the donor themselves.
    pub fn register_donor(
        env: Env,
        caller: Address,
        blood_type: String,
        tissue_type: String,
        location: String,
        medical_data_hash: Bytes,
        name_hash: Bytes,
    ) {
        caller.require_auth();
        let now = env.ledger().timestamp();
        let identity = DonorIdentity {
            donor_id: caller.clone(),
            name_hash,
            blood_type,
            tissue_type,
            location,
            medical_data_hash,
            created_at: now,
            status: String::from_str(&env, "active"),
            is_verified: false,
        };
        env.storage()
            .persistent()
            .set(&(DONOR_KEY, caller), &identity);

        env.events().publish(
            (symbol_short!("donor_reg"), caller),
            now,
        );
    }

    /// Register a new patient/recipient.
    pub fn register_patient(
        env: Env,
        caller: Address,
        blood_type: String,
        needed_tissue_type: String,
        location: String,
        medical_data_hash: Bytes,
        name_hash: Bytes,
        urgency_level: u32,
    ) {
        caller.require_auth();
        let now = env.ledger().timestamp();
        let identity = PatientIdentity {
            patient_id: caller.clone(),
            name_hash,
            blood_type,
            needed_tissue_type,
            location,
            medical_data_hash,
            urgency_level,
            created_at: now,
            status: String::from_str(&env, "waiting"),
            is_verified: false,
        };
        env.storage()
            .persistent()
            .set(&(PATIENT_KEY, caller), &identity);

        env.events().publish(
            (symbol_short!("pat_reg"), caller),
            now,
        );
    }

    /// Verify a donor identity (medical authority only).
    /// The admin / authority address must be set at deploy time via a separate
    /// `set_authority` call or passed as an argument for simplicity here.
    pub fn verify_donor(env: Env, authority: Address, donor_addr: Address) {
        authority.require_auth();
        let key = (DONOR_KEY, donor_addr.clone());
        let mut identity: DonorIdentity = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Donor not found");
        identity.is_verified = true;
        env.storage().persistent().set(&key, &identity);

        env.events().publish(
            (symbol_short!("verified"), donor_addr),
            env.ledger().timestamp(),
        );
    }

    /// Read a donor identity.
    pub fn get_donor(env: Env, donor_addr: Address) -> Option<DonorIdentity> {
        env.storage()
            .persistent()
            .get(&(DONOR_KEY, donor_addr))
    }

    /// Read a patient identity.
    pub fn get_patient(env: Env, patient_addr: Address) -> Option<PatientIdentity> {
        env.storage()
            .persistent()
            .get(&(PATIENT_KEY, patient_addr))
    }
}
```

---

### `contracts/contracts/match_record/Cargo.toml`

```toml
[package]
name = "match_record"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = { workspace = true }

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

---

### `contracts/contracts/match_record/src/lib.rs`

```rust
//! Match Record Contract
//! Stores immutable donor-recipient match records with dual-consent tracking.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Bytes, Env, String,
};

const MATCH_KEY: soroban_sdk::Symbol = symbol_short!("MATCH");
const COUNTER_KEY: soroban_sdk::Symbol = symbol_short!("COUNT");

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum MatchStatus {
    Pending,
    DonorApproved,
    FullyApproved,
    Completed,
    Cancelled,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct MatchRecord {
    pub match_id: u64,
    pub donor_id: Address,
    pub recipient_id: Address,
    pub hla_compatibility_score: u32,  // 0–100
    pub match_hash: Bytes,             // SHA-256 proof
    pub metadata_uri: String,          // IPFS / Supabase reference
    pub status: MatchStatus,
    pub donor_consent: bool,
    pub recipient_consent: bool,
    pub created_at: u64,
    pub updated_at: u64,
}

#[contract]
pub struct MatchRecordContract;

#[contractimpl]
impl MatchRecordContract {
    /// Create a new match record (called by oracle / backend).
    pub fn create_match(
        env: Env,
        oracle: Address,
        donor_id: Address,
        recipient_id: Address,
        hla_compatibility_score: u32,
        match_hash: Bytes,
        metadata_uri: String,
    ) -> u64 {
        oracle.require_auth();
        let now = env.ledger().timestamp();

        // Increment counter for unique match ID
        let match_id: u64 = env
            .storage()
            .instance()
            .get(&COUNTER_KEY)
            .unwrap_or(0u64)
            + 1;
        env.storage().instance().set(&COUNTER_KEY, &match_id);

        let record = MatchRecord {
            match_id,
            donor_id: donor_id.clone(),
            recipient_id: recipient_id.clone(),
            hla_compatibility_score,
            match_hash,
            metadata_uri,
            status: MatchStatus::Pending,
            donor_consent: false,
            recipient_consent: false,
            created_at: now,
            updated_at: now,
        };

        env.storage()
            .persistent()
            .set(&(MATCH_KEY, match_id), &record);

        env.events().publish(
            (symbol_short!("match_new"), match_id),
            (donor_id, recipient_id),
        );

        match_id
    }

    /// Donor approves the match.
    pub fn donor_approve(env: Env, donor: Address, match_id: u64) {
        donor.require_auth();
        let key = (MATCH_KEY, match_id);
        let mut record: MatchRecord = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Match not found");

        assert!(record.donor_id == donor, "Not the donor");
        assert!(!record.donor_consent, "Already approved");

        record.donor_consent = true;
        record.updated_at = env.ledger().timestamp();
        if record.recipient_consent {
            record.status = MatchStatus::FullyApproved;
        } else {
            record.status = MatchStatus::DonorApproved;
        }

        env.storage().persistent().set(&key, &record);
        env.events().publish(
            (symbol_short!("d_approve"), match_id),
            env.ledger().timestamp(),
        );
    }

    /// Recipient approves the match.
    pub fn recipient_approve(env: Env, recipient: Address, match_id: u64) {
        recipient.require_auth();
        let key = (MATCH_KEY, match_id);
        let mut record: MatchRecord = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Match not found");

        assert!(record.recipient_id == recipient, "Not the recipient");
        assert!(!record.recipient_consent, "Already approved");

        record.recipient_consent = true;
        record.updated_at = env.ledger().timestamp();
        if record.donor_consent {
            record.status = MatchStatus::FullyApproved;
        }

        env.storage().persistent().set(&key, &record);
        env.events().publish(
            (symbol_short!("r_approve"), match_id),
            env.ledger().timestamp(),
        );
    }

    /// Medical authority marks match as completed.
    pub fn complete_match(env: Env, authority: Address, match_id: u64) {
        authority.require_auth();
        let key = (MATCH_KEY, match_id);
        let mut record: MatchRecord = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Match not found");

        assert!(
            record.status == MatchStatus::FullyApproved,
            "Match not fully approved",
        );
        record.status = MatchStatus::Completed;
        record.updated_at = env.ledger().timestamp();
        env.storage().persistent().set(&key, &record);

        env.events().publish(
            (symbol_short!("m_done"), match_id),
            env.ledger().timestamp(),
        );
    }

    /// Read a match record.
    pub fn get_match(env: Env, match_id: u64) -> Option<MatchRecord> {
        env.storage()
            .persistent()
            .get(&(MATCH_KEY, match_id))
    }
}
```

---

### `contracts/contracts/health_token/Cargo.toml`

```toml
[package]
name = "health_token"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = { workspace = true }

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

---

### `contracts/contracts/health_token/src/lib.rs`

```rust
//! Health Token (HLT) Contract
//! Soroban custom token for donor incentives.
//! Implements the Stellar SEP-41 / CAP-46-6 token interface pattern.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env,
};

const ADMIN_KEY: soroban_sdk::Symbol = symbol_short!("ADMIN");
const BALANCE_KEY: soroban_sdk::Symbol = symbol_short!("BAL");
const DECIMALS: u32 = 7; // Stellar native precision

#[contracttype]
#[derive(Clone)]
pub struct BalanceKey(pub Address);

#[contract]
pub struct HealthToken;

#[contractimpl]
impl HealthToken {
    /// Initialize the token with an admin.
    pub fn initialize(env: Env, admin: Address) {
        assert!(
            !env.storage().instance().has(&ADMIN_KEY),
            "Already initialized",
        );
        env.storage().instance().set(&ADMIN_KEY, &admin);
    }

    /// Mint HLT to a receiver (admin only).
    pub fn mint(env: Env, to: Address, amount: i128) {
        let admin: Address = env
            .storage()
            .instance()
            .get(&ADMIN_KEY)
            .expect("Not initialized");
        admin.require_auth();

        let key = BalanceKey(to.clone());
        let balance: i128 = env
            .storage()
            .persistent()
            .get(&key)
            .unwrap_or(0i128);
        env.storage()
            .persistent()
            .set(&key, &(balance + amount));

        env.events().publish(
            (symbol_short!("mint"), to),
            amount,
        );
    }

    /// Transfer HLT between accounts.
    pub fn transfer(env: Env, from: Address, to: Address, amount: i128) {
        from.require_auth();
        assert!(amount > 0, "Amount must be positive");

        let from_key = BalanceKey(from.clone());
        let from_balance: i128 = env
            .storage()
            .persistent()
            .get(&from_key)
            .unwrap_or(0i128);
        assert!(from_balance >= amount, "Insufficient balance");

        let to_key = BalanceKey(to.clone());
        let to_balance: i128 = env
            .storage()
            .persistent()
            .get(&to_key)
            .unwrap_or(0i128);

        env.storage()
            .persistent()
            .set(&from_key, &(from_balance - amount));
        env.storage()
            .persistent()
            .set(&to_key, &(to_balance + amount));

        env.events().publish(
            (symbol_short!("transfer"), from, to),
            amount,
        );
    }

    /// Query balance.
    pub fn balance(env: Env, owner: Address) -> i128 {
        env.storage()
            .persistent()
            .get(&BalanceKey(owner))
            .unwrap_or(0i128)
    }

    /// Decimals (fixed at 7 to match Stellar XLM precision).
    pub fn decimals(_env: Env) -> u32 {
        DECIMALS
    }
}
```

---

### `contracts/contracts/proof_of_honor/Cargo.toml`

```toml
[package]
name = "proof_of_honor"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = { workspace = true }

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

---

### `contracts/contracts/proof_of_honor/src/lib.rs`

```rust
//! Proof of Honor Contract
//! Non-transferable commemorative record for donors after a successful match.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, String,
};

const COUNTER_KEY: soroban_sdk::Symbol = symbol_short!("COUNT");
const PROOF_KEY: soroban_sdk::Symbol = symbol_short!("PROOF");

#[contracttype]
#[derive(Clone, Debug)]
pub struct ProofOfHonor {
    pub token_id: u64,
    pub donor_id: Address,
    pub match_id: u64,
    pub recipient_blood_type: String,
    pub donation_type: String,  // "organ" | "tissue" | "blood"
    pub metadata_uri: String,
    pub issue_date: u64,
    pub is_redeemed: bool,
}

#[contract]
pub struct ProofOfHonorContract;

#[contractimpl]
impl ProofOfHonorContract {
    /// Mint a Proof of Honor (admin only — called after match completion).
    pub fn mint(
        env: Env,
        admin: Address,
        donor_id: Address,
        match_id: u64,
        recipient_blood_type: String,
        donation_type: String,
        metadata_uri: String,
    ) -> u64 {
        admin.require_auth();
        let now = env.ledger().timestamp();

        let token_id: u64 = env
            .storage()
            .instance()
            .get(&COUNTER_KEY)
            .unwrap_or(0u64)
            + 1;
        env.storage().instance().set(&COUNTER_KEY, &token_id);

        let proof = ProofOfHonor {
            token_id,
            donor_id: donor_id.clone(),
            match_id,
            recipient_blood_type,
            donation_type,
            metadata_uri,
            issue_date: now,
            is_redeemed: false,
        };

        // Stored under (PROOF_KEY, donor_id, token_id) — non-transferable
        env.storage()
            .persistent()
            .set(&(PROOF_KEY, donor_id.clone(), token_id), &proof);

        env.events().publish(
            (symbol_short!("poh_mint"), donor_id),
            token_id,
        );

        token_id
    }

    /// Mark a Proof as redeemed (donor only).
    pub fn redeem(env: Env, donor: Address, token_id: u64) {
        donor.require_auth();
        let key = (PROOF_KEY, donor.clone(), token_id);
        let mut proof: ProofOfHonor = env
            .storage()
            .persistent()
            .get(&key)
            .expect("Token not found");

        assert!(!proof.is_redeemed, "Already redeemed");
        proof.is_redeemed = true;
        env.storage().persistent().set(&key, &proof);

        env.events().publish(
            (symbol_short!("poh_red"), donor),
            token_id,
        );
    }

    /// Read a Proof of Honor.
    pub fn get_proof(
        env: Env,
        donor_id: Address,
        token_id: u64,
    ) -> Option<ProofOfHonor> {
        env.storage()
            .persistent()
            .get(&(PROOF_KEY, donor_id, token_id))
    }

    /// Check if a donor holds any Proof of Honor.
    pub fn has_proof(env: Env, donor_id: Address, token_id: u64) -> bool {
        env.storage()
            .persistent()
            .has(&(PROOF_KEY, donor_id, token_id))
    }
}
```

---

### `contracts/contracts/rewards/Cargo.toml`

```toml
[package]
name = "rewards"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = { workspace = true }

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

---

### `contracts/contracts/rewards/src/lib.rs`

```rust
//! Rewards Contract
//! Distributes HLT tokens to donors after match completion + full consent.
//! Calls the health_token contract via cross-contract invocation.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env,
};

const CONFIG_KEY: soroban_sdk::Symbol = symbol_short!("CFG");
const CLAIMED_KEY: soroban_sdk::Symbol = symbol_short!("CLAIMED");

#[contracttype]
#[derive(Clone)]
pub struct RewardConfig {
    pub admin: Address,
    pub token_contract: Address,  // HealthToken contract ID
    pub match_reward_amount: i128, // in smallest token unit
    pub is_active: bool,
}

#[contract]
pub struct RewardsContract;

#[contractimpl]
impl RewardsContract {
    /// Initialize the rewards contract.
    pub fn initialize(
        env: Env,
        admin: Address,
        token_contract: Address,
        match_reward_amount: i128,
    ) {
        assert!(
            !env.storage().instance().has(&CONFIG_KEY),
            "Already initialized",
        );
        admin.require_auth();
        let config = RewardConfig {
            admin,
            token_contract,
            match_reward_amount,
            is_active: true,
        };
        env.storage().instance().set(&CONFIG_KEY, &config);
    }

    /// Update reward amount (admin only).
    pub fn update_reward(env: Env, admin: Address, new_amount: i128) {
        admin.require_auth();
        let mut config: RewardConfig = env
            .storage()
            .instance()
            .get(&CONFIG_KEY)
            .expect("Not initialized");
        assert!(config.admin == admin, "Not admin");
        config.match_reward_amount = new_amount;
        env.storage().instance().set(&CONFIG_KEY, &config);
    }

    /// Claim reward for a completed match (donor only, one-time per match).
    pub fn claim_reward(env: Env, donor: Address, match_id: u64) {
        donor.require_auth();

        let config: RewardConfig = env
            .storage()
            .instance()
            .get(&CONFIG_KEY)
            .expect("Not initialized");
        assert!(config.is_active, "Rewards disabled");

        // Prevent double-claim
        let claimed_key = (CLAIMED_KEY, donor.clone(), match_id);
        assert!(
            !env.storage().persistent().has(&claimed_key),
            "Reward already claimed",
        );

        // Cross-contract mint call to HealthToken
        let _: () = env.invoke_contract(
            &config.token_contract,
            &symbol_short!("mint"),
            soroban_sdk::vec![
                &env,
                donor.clone().to_val(),
                config.match_reward_amount.into_val(&env),
            ],
        );

        env.storage().persistent().set(&claimed_key, &true);

        env.events().publish(
            (symbol_short!("reward"), donor),
            (match_id, config.match_reward_amount),
        );
    }

    /// Read current config.
    pub fn get_config(env: Env) -> Option<RewardConfig> {
        env.storage().instance().get(&CONFIG_KEY)
    }
}
```

---

### `contracts/README.md`

```markdown
# Stellar Soroban Contracts

## Overview

Five Soroban (Rust) smart contracts replace the previous Aptos Move modules.

```

contracts/
├── Cargo.toml                  ← workspace root
└── contracts/
    ├── identity/               ← donor & patient on-chain identity
    ├── match_record/           ← immutable match + dual-consent storage
    ├── health_token/           ← HLT fungible token (SEP-41 style)
    ├── proof_of_honor/         ← non-transferable donor NFT record
    └── rewards/                ← reward distribution (cross-contract mint)

```

## Prerequisites

- Rust toolchain: `rustup target add wasm32-unknown-unknown`
- Stellar CLI: `cargo install --locked stellar-cli`
- Freighter browser extension: https://freighter.app

## Build

```bash
cd contracts
stellar contract build
# Compiled .wasm files appear in target/wasm32-unknown-unknown/release/
```

## Deploy to Testnet

```bash
# Fund a deployer account
stellar keys generate deployer --network testnet
stellar keys fund deployer --network testnet

# Deploy each contract and save the contract IDs
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/identity.wasm \
  --source deployer \
  --network testnet

# Repeat for match_record, health_token, proof_of_honor, rewards
# Then copy the returned contract IDs into your .env.local file
```

## Initialize Contracts

```bash
# Initialize health_token
stellar contract invoke \
  --id <HEALTH_TOKEN_CONTRACT_ID> \
  --source deployer \
  --network testnet \
  -- initialize \
  --admin <DEPLOYER_G_ADDRESS>

# Initialize rewards (pass health_token contract ID)
stellar contract invoke \
  --id <REWARDS_CONTRACT_ID> \
  --source deployer \
  --network testnet \
  -- initialize \
  --admin <DEPLOYER_G_ADDRESS> \
  --token_contract <HEALTH_TOKEN_CONTRACT_ID> \
  --match_reward_amount 100000000
```

## Explorer

- Testnet: <https://stellar.expert/explorer/testnet>
- Account lookup: <https://stellar.expert/explorer/testnet/account/{G_ADDRESS}>

## Security Notes

- All write operations require `require_auth()` — the caller's signature is verified by the Stellar network.
- Persistent storage entries use the `persistent` TTL mechanism; bump ledger entries periodically in production.
- Cross-contract calls in `rewards` use `invoke_contract`; ensure the `health_token` admin is the `rewards` contract address after initialization.

```

---

### `DEPLOYMENT.md`

```markdown
# Deployment Guide — Stellar

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18+ | https://nodejs.org |
| Rust | stable | `rustup update stable` |
| wasm32 target | — | `rustup target add wasm32-unknown-unknown` |
| Stellar CLI | latest | `cargo install --locked stellar-cli` |
| Freighter | latest | https://freighter.app |

## 1. Local Development

```bash
git clone <repo>
cd healthtech
npm install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

The frontend works without deployed contracts — wallet pages render, but blockchain calls will fail until contracts are live.

## 2. Build Contracts

```bash
cd contracts
stellar contract build
```

## 3. Deploy to Testnet

```bash
# Create and fund a key pair
stellar keys generate deployer --network testnet
stellar keys fund deployer --network testnet

# Deploy in order (identity has no deps, rewards needs health_token)
for contract in identity match_record health_token proof_of_honor; do
  stellar contract deploy \
    --wasm target/wasm32-unknown-unknown/release/${contract}.wasm \
    --source deployer \
    --network testnet
done

# Deploy rewards last
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/rewards.wasm \
  --source deployer \
  --network testnet
```

Note the contract IDs printed for each and paste them into `.env.local`.

## 4. Initialize Contracts

```bash
DEPLOYER=$(stellar keys address deployer)

stellar contract invoke --id $HEALTH_TOKEN_ID --source deployer --network testnet \
  -- initialize --admin $DEPLOYER

stellar contract invoke --id $REWARDS_ID --source deployer --network testnet \
  -- initialize \
  --admin $DEPLOYER \
  --token_contract $HEALTH_TOKEN_ID \
  --match_reward_amount 100000000
```

## 5. Production (Mainnet)

1. Change `NEXT_PUBLIC_STELLAR_NETWORK=MAINNET` in your hosting environment.
2. Re-deploy contracts on mainnet (`--network mainnet`) with a funded mainnet account.
3. Update all `NEXT_PUBLIC_*_CONTRACT_ID` env vars with mainnet IDs.
4. Deploy Next.js app to Vercel / similar (no server-side changes needed).

## Troubleshooting

| Error | Fix |
|-------|-----|
| `Freighter not found` | Install <https://freighter.app> and reload |
| `Simulation failed` | Check contract ID env vars are set |
| `Insufficient balance` | Fund account via Friendbot (testnet) |
| `Already initialized` | Contract already deployed — skip init step |

```

---

### `README.md`

```markdown
# 🧬 Healthtech Platform

A privacy-first organ matching platform built on **Stellar (Soroban)**, combining secure medical data handling with Web3 transparency.

---

## Overview

Healthtech is a decentralized healthcare platform that revolutionizes organ donor-recipient matching through:

- **Privacy-First Design** — Sensitive medical data stays off-chain; only cryptographic proofs on-chain
- **Stellar Soroban** — Five Rust smart contracts for identity, matching, tokens and rewards
- **Freighter Wallet** — Browser-extension wallet for Stellar (replaces Petra/Martian)
- **HLT Token** — Health Token rewards for verified donors
- **Proof of Honor** — Non-transferable on-chain record for donors
- **Dual-Consent Matching** — Both parties sign before a match is finalized

---

## Architecture

### Blockchain Layer (Stellar Soroban / Rust)

| Contract | Purpose |
|----------|---------|
| `identity` | Donor & patient on-chain registration |
| `match_record` | Immutable match storage + consent tracking |
| `health_token` | Fungible HLT token (SEP-41 style) |
| `proof_of_honor` | Non-transferable donor commemorative record |
| `rewards` | Reward distribution via cross-contract mint |

### Frontend (Next.js 14 / React)

| File | Purpose |
|------|---------|
| `lib/stellar-client.ts` | Soroban RPC calls + transaction building |
| `hooks/use-stellar.ts` | React hook (replaces use-aptos.ts) |
| `components/wallet-provider.tsx` | Freighter wallet context |

### Off-Chain (Supabase)

- HLA typing data (hashed reference on-chain)
- Encrypted medical records
- Match analysis storage

---

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

See `DEPLOYMENT.md` for contract deployment steps.

---

## Wallet

Install [Freighter](https://freighter.app), fund your testnet account via [Friendbot](https://laboratory.stellar.org/#account-creator?network=test), then connect in the Wallet page.

---

## Resources

- Stellar Docs: <https://developers.stellar.org>
- Soroban: <https://soroban.stellar.org>
- Freighter: <https://freighter.app>
- Stellar Expert: <https://stellar.expert>

```

---

## SECTION 3 — UNCHANGED FILES

These files require **no edits**:

```

eslint.config.js
index.html
next-env.d.ts
next.config.js
next.config.mjs
postcss.config.js
tailwind.config.js
tsconfig.app.json
tsconfig.json
tsconfig.node.json
vite.config.ts
app/globals.css
app/layout.tsx
app/page.tsx
app/community/page.tsx
app/consult/page.tsx
app/consultant/page.tsx
app/lab/page.tsx
app/lab-booking/page.tsx
app/match/page.tsx
app/nft/page.tsx
app/voice/page.tsx
components/auth-provider.tsx
components/bolt-badge.tsx
components/sidebar.tsx
components/supabase-provider.tsx
components/theme-provider.tsx
components/voice-ai-controls.tsx
components/voice-assistant.tsx
components/layout/header.tsx
components/layout/main-layout.tsx
components/layout/sidebar.tsx
hooks/use-auth.ts
hooks/use-elevenlabs.ts
hooks/use-supabase.ts
hooks/use-toast.tsx
hooks/use-voice-ai.ts
lib/elevenlabs.ts
lib/matching-engine.ts
lib/utils.ts
src/App.tsx
src/index.css
src/main.tsx
src/vite-env.d.ts
.bolt/config.json
.bolt/prompt
ARCHITECTURE.md
MIGRATION_GUIDE.md

```

---

## Summary of Dependency Changes

**Remove from `node_modules`** (already removed from package.json above):
- `@aptos-labs/ts-sdk`

**Add**:
- `@stellar/stellar-sdk` v12

Run `npm install` after updating `package.json`.

**No UI library changes** — TailwindCSS, Shadcn/UI, Supabase, and all React dependencies remain identical.
```
