//! A single Supabase refresh token per opted-in profile, separate from all
//! SSH credentials and vault keys. The service and type are fixed, and the
//! account name is opaque. No file fallback and no platform errors in logs.

use zeroize::Zeroizing;

#[cfg(any(target_os = "macos", target_os = "linux", windows))]
const SERVICE: &str = "com.hesperialabs.vaelik.account.v1";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Unavailable;

type Result<T> = std::result::Result<T, Unavailable>;

fn validate_slot(slot: &str) -> Result<()> {
    if slot.len() == 64 && slot.bytes().all(|b| b.is_ascii_hexdigit()) {
        Ok(())
    } else {
        Err(Unavailable)
    }
}

fn validate_token(token: &str) -> Result<()> {
    if (1..=1024).contains(&token.len()) && token.bytes().all(|b| b.is_ascii_graphic()) {
        Ok(())
    } else {
        Err(Unavailable)
    }
}

pub fn save(slot: &str, token: &str) -> Result<()> {
    validate_slot(slot)?;
    validate_token(token)?;
    platform::save(slot, token)
}

pub fn read(slot: &str) -> Result<Option<Zeroizing<String>>> {
    validate_slot(slot)?;
    let token = platform::read(slot)?;
    if let Some(ref text) = token {
        validate_token(text)?;
    }
    Ok(token)
}

pub fn erase(slot: &str) -> Result<()> {
    validate_slot(slot)?;
    platform::erase(slot)
}

#[cfg(target_os = "macos")]
mod platform {
    use super::*;
    use security_framework::passwords::{self, PasswordOptions};

    fn options(slot: &str) -> PasswordOptions {
        // The login keychain also works for the ad-hoc signed beta.
        let mut options = PasswordOptions::new_generic_password(SERVICE, slot);
        options.set_access_synchronized(Some(false));
        options
    }

    pub(super) fn save(slot: &str, token: &str) -> Result<()> {
        passwords::set_generic_password_options(token.as_bytes(), options(slot))
            .map_err(|_| Unavailable)
    }

    pub(super) fn read(slot: &str) -> Result<Option<Zeroizing<String>>> {
        match passwords::generic_password(options(slot)) {
            Ok(bytes) => {
                let bytes = Zeroizing::new(bytes);
                let text = std::str::from_utf8(&bytes).map_err(|_| Unavailable)?;
                Ok(Some(Zeroizing::new(text.to_owned())))
            }
            Err(e) if e.code() == -25300 => Ok(None),
            Err(_) => Err(Unavailable),
        }
    }

    pub(super) fn erase(slot: &str) -> Result<()> {
        match passwords::delete_generic_password_options(options(slot)) {
            Ok(()) => Ok(()),
            Err(e) if e.code() == -25300 => Ok(()),
            Err(_) => Err(Unavailable),
        }
    }
}

#[cfg(target_os = "linux")]
mod platform {
    use super::*;
    use secret_service::{EncryptionType, blocking::SecretService};
    use std::collections::HashMap;

    fn attributes(slot: &str) -> HashMap<&str, &str> {
        HashMap::from([("application", SERVICE), ("id", slot)])
    }

    pub(super) fn save(slot: &str, token: &str) -> Result<()> {
        let service = SecretService::connect(EncryptionType::Dh).map_err(|_| Unavailable)?;
        let collection = service.get_default_collection().map_err(|_| Unavailable)?;
        collection.unlock().map_err(|_| Unavailable)?;
        collection
            .create_item(
                "Vaelik Account",
                attributes(slot),
                token.as_bytes(),
                true,
                "text/plain",
            )
            .map_err(|_| Unavailable)?;
        Ok(())
    }

    pub(super) fn read(slot: &str) -> Result<Option<Zeroizing<String>>> {
        let service = SecretService::connect(EncryptionType::Dh).map_err(|_| Unavailable)?;
        let items = service
            .search_items(attributes(slot))
            .map_err(|_| Unavailable)?;
        let Some(item) = items.unlocked.into_iter().chain(items.locked).next() else {
            return Ok(None);
        };
        item.unlock().map_err(|_| Unavailable)?;
        let bytes = Zeroizing::new(item.get_secret().map_err(|_| Unavailable)?);
        let text = std::str::from_utf8(&bytes).map_err(|_| Unavailable)?;
        Ok(Some(Zeroizing::new(text.to_owned())))
    }

    pub(super) fn erase(slot: &str) -> Result<()> {
        let service = SecretService::connect(EncryptionType::Dh).map_err(|_| Unavailable)?;
        let items = service
            .search_items(attributes(slot))
            .map_err(|_| Unavailable)?;
        for item in items.unlocked.into_iter().chain(items.locked) {
            item.unlock().map_err(|_| Unavailable)?;
            item.delete().map_err(|_| Unavailable)?;
        }
        Ok(())
    }
}

#[cfg(windows)]
mod platform {
    use super::*;
    use keyring::{Entry, Error};

    fn entry(slot: &str) -> Result<Entry> {
        Entry::new(SERVICE, slot).map_err(|_| Unavailable)
    }

    pub(super) fn save(slot: &str, token: &str) -> Result<()> {
        entry(slot)?.set_password(token).map_err(|_| Unavailable)
    }

    pub(super) fn read(slot: &str) -> Result<Option<Zeroizing<String>>> {
        match entry(slot)?.get_password() {
            Ok(value) => Ok(Some(Zeroizing::new(value))),
            Err(Error::NoEntry) => Ok(None),
            Err(_) => Err(Unavailable),
        }
    }

    pub(super) fn erase(slot: &str) -> Result<()> {
        match entry(slot)?.delete_credential() {
            Ok(()) | Err(Error::NoEntry) => Ok(()),
            Err(_) => Err(Unavailable),
        }
    }
}

#[cfg(not(any(target_os = "macos", target_os = "linux", windows)))]
mod platform {
    use super::*;

    pub(super) fn save(_: &str, _: &str) -> Result<()> {
        Err(Unavailable)
    }

    pub(super) fn read(_: &str) -> Result<Option<Zeroizing<String>>> {
        Err(Unavailable)
    }

    pub(super) fn erase(_: &str) -> Result<()> {
        Err(Unavailable)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn refuses_labels_and_unbounded_credentials_before_accessing_the_store() {
        for id in ["", "name@example.test", &"a".repeat(63), &"g".repeat(64)] {
            assert_eq!(save(id, "test"), Err(Unavailable));
            assert_eq!(read(id), Err(Unavailable));
            assert_eq!(erase(id), Err(Unavailable));
        }
        let slot = "a".repeat(64);
        for token in ["", "a\nb", "two words", &"0".repeat(1025)] {
            assert_eq!(save(&slot, token), Err(Unavailable));
        }
        assert_eq!(validate_token("synthetic_opaque-value"), Ok(()));
    }
}
