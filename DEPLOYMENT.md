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
