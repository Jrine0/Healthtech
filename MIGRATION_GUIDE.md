# 🔄 Migration Guide: From Algorand to Aptos

This guide documents the transformation of the HLAhub platform to Healthtech, migrating from Algorand to Aptos blockchain architecture.

---

## 📋 Summary of Changes

### Blockchain Layer
| Aspect | Before (Algorand) | After (Aptos) |
|--------|------------------|---------------|
| **Blockchain** | Algorand | Aptos |
| **Contracts** | TEAL | Move language |
| **Wallets** | MyAlgo, Pera | Petra, Martian, Pontem |
| **Token** | Algo (ALG) | HealthToken (HLT) + Aptos |
| **NFTs** | ASA tokens | Aptos Objects |
| **Network** | Testnet/Mainnet | Testnet/Mainnet |

### Backend Integration
| Component | Before | After |
|-----------|--------|-------|
| **Blockchain Client** | algosdk | @aptos-labs/ts-sdk |
| **Smart Contracts** | TEAL scripts | Move modules |
| **Storage** | Algorand transaction notes | Aptos events + Supabase |
| **Payment System** | Algorand payments | Aptos fungible coins |

### Frontend Changes
| Feature | Before | After |
|---------|--------|-------|
| **Wallet Connection** | useWallet (MyAlgo/Pera) | useWallet (Petra/Martian) |
| **Transactions** | AlgorandTx | AptosTx via TypeScript SDK |
| **NFT Display** | ASA token IDs | Aptos Object addresses |
| **Voice AI** | ElevenLabs integration | Disabled (focus on blockchain) |

---

## 🚀 Deployment Steps

### 1. **Environment Setup**

```bash
# Install dependencies
npm install

# Update .env.local with Aptos configuration
NEXT_PUBLIC_APTOS_NETWORK=testnet
NEXT_PUBLIC_APTOS_RPC=https://testnet.aptoslabs.com/v1
NEXT_PUBLIC_HEALTH_PLATFORM_ADDRESS=<deployed_address>
```

### 2. **Deploy Move Contracts**

```bash
# Install Aptos CLI
# Instructions: https://aptos.dev/build/cli

# Navigate to contracts directory
cd contracts

# Compile contracts
aptos move compile

# Deploy to testnet (requires wallet with APT)
aptos move publish \
  --named-addresses health_platform=<your_address> \
  --network testnet

# Update deployed address in lib/aptos-client.ts
cd ..
```

### 3. **Database Migration (Supabase)**

```sql
-- Create tables for new schema
CREATE TABLE hla_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  hla_data JSONB NOT NULL,
  hash TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id TEXT NOT NULL,
  recipient_id TEXT NOT NULL,
  compatibility_score INTEGER CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
  match_hash TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address TEXT NOT NULL,
  match_id INTEGER NOT NULL,
  signature TEXT NOT NULL,
  message TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE hla_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
```

### 4. **Frontend Deployment**

```bash
# Build application
npm run build

# Test locally
npm run start

# Deploy to Vercel/Netlify
# Set environment variables in deployment platform
# Deploy from main branch
```

---

## 🔀 Code Migration Reference

### Wallet Connection (Before → After)

**Before:**
```typescript
import { useWallet } from "@/hooks/use-wallet"
// Connected to MyAlgo/Pera via Algorand provider
const { address, signTransaction } = useWallet()
```

**After:**
```typescript
import { useWallet } from "@/components/wallet-provider"
// Connected to Petra/Martian via Aptos provider
const { address, signTransaction, connected } = useWallet()
```

### Creating Transactions (Before → After)

**Before:**
```typescript
import algosdk from "algosdk"
const txn = algosdk.makePaymentTxnWithSuggestedParams(...)
const signedTxn = await wallet.signTransaction(txn)
```

**After:**
```typescript
import { registerDonor } from "@/lib/aptos-client"
const txHash = await registerDonor(address, donorData, signer)
```

### NFT Minting (Before → After)

**Before:**
```typescript
// Algorand ASA creation
const txn = algosdk.makeAssetCreateTxnWithSuggestedParams(...)
```

**After:**
```typescript
// Aptos Objects (non-transferable ProofOfHonor)
// Called automatically after match completion
// Stored in Aptos state, not transferable
```

---

## 🧪 Testing Checklist

### Unit Tests
- [ ] Donor registration flow
- [ ] Patient registration flow
- [ ] HLA compatibility calculation
- [ ] Match consent approval (both parties)
- [ ] Reward claim distribution

### Integration Tests
- [ ] End-to-end match workflow
- [ ] Wallet connection and disconnection
- [ ] Transaction signing and submission
- [ ] Supabase data synchronization
- [ ] Aptos event indexing

### Manual Testing
- [ ] Deploy contracts to testnet
- [ ] Connect via Petra wallet
- [ ] Register as donor
- [ ] Register as patient
- [ ] Create match (backend)
- [ ] Approve match (both parties)
- [ ] Claim reward
- [ ] Verify balance update

---

## 🔗 API Compatibility

### Old Algorand Endpoints (Removed)
```
❌ https://testnet.algoexplorer.io/
❌ https://node.algoexplorerapi.io/
```

### New Aptos Endpoints (Active)
```
✅ https://testnet.aptoslabs.com/v1
✅ https://explorer.aptoslabs.com/
```

---

## 📊 Data Schema Changes

### Wallet Address Format

**Algorand:**
```
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAY5HVY
```

**Aptos:**
```
0x1234567890123456789012345678901234567890123456789012345678901234
```

### Match Record Structure

**Algorand (on-chain):**
```json
{
  "donor": "ADDR...",
  "recipient": "ADDR...",
  "compatibility": 96,
  "txn_id": "TX..."
}
```

**Aptos (on-chain):**
```move
MatchRecord {
    match_id: u64,
    donor_id: address,
    recipient_id: address,
    hla_compatibility_score: u8,
    match_hash: vector<u8>,
    timestamp: u64,
    status: String,
    donor_consent: bool,
    recipient_consent: bool
}
```

---

## ⚠️ Breaking Changes

1. **Wallet Addresses**: Old Algorand addresses are not compatible with Aptos
2. **Transaction Format**: Aptos uses TypeScript SDK; no TEAL scripts
3. **Storage**: Move from Algorand transaction notes to Aptos events
4. **Voice AI**: ElevenLabs integration completely removed
5. **Reddit Integration**: Devvit SDK removed (focus on healthcare compliance)

---

## 🔐 Security Migration Notes

### Private Keys
- ✅ NOT stored in frontend
- ✅ Managed by wallet extensions (Petra/Martian)
- ✅ No migration of old keys needed

### Medical Data
- ✅ Still encrypted in Supabase (unchanged)
- ✅ Hashes stored on-chain for verification
- ✅ Off-chain storage remains private

### Consent
- ✅ Now recorded on blockchain (immutable)
- ✅ Dual-signature approval required
- ✅ Audit trail via events

---

## 📞 Support & Resources

- **Aptos Documentation**: https://aptos.dev
- **Move Language Guide**: https://move-language.github.io
- **Testnet Faucet**: https://faucet.testnet.aptos.dev/
- **Wallet Setup**: https://petra.app/, https://martianwallet.com/

---

## 🎯 Next Steps

1. Deploy Move contracts to testnet
2. Update frontend with contract addresses
3. Test complete workflow end-to-end
4. Migrate user data (off-chain only)
5. Deploy to production (mainnet)
6. Sunset old Algorand infrastructure

---

**Status**: ✅ **Complete** - Healthtech v0.2.0 ready for testnet deployment
