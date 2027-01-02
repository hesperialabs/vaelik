//! The account is available independently of the vault. Only an opaque
//! per-profile slot is accepted, never an arbitrary keychain service or path.
use vaelik_app::account_store;
use zeroize::Zeroizing;

pub fn remember_session(slot: String, token: String) -> bool {
    let token = Zeroizing::new(token);
    account_store::save(&slot, &token).is_ok()
}

pub fn remembered_session(slot: String) -> Result<Option<String>, String> {
    account_store::read(&slot)
        .map(|token| token.map(|value| value.to_string()))
        .map_err(|_| "credential store unavailable".to_owned())
}

pub fn forget_session(slot: String) -> bool {
    account_store::erase(&slot).is_ok()
}
