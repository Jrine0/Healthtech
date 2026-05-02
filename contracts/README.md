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
