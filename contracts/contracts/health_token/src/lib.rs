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
