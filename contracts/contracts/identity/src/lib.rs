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
