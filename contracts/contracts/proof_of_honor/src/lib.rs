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
