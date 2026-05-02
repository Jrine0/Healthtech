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
