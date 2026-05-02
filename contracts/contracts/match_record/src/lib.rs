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
