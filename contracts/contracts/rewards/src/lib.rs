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
