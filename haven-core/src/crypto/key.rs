use zeroize::{Zeroize, ZeroizeOnDrop};
use argon2::Argon2;

#[derive(Clone, Zeroize, ZeroizeOnDrop, Debug)]
pub struct DerivedKey {
    pub bytes: [u8; 32],
}

pub fn derive_key(password: &str, salt: &[u8; 16]) -> Result<DerivedKey, String> {
    let mut key_bytes = [0u8; 32];
    let argon2 = Argon2::default();
    argon2.hash_password_into(password.as_bytes(), salt, &mut key_bytes)
        .map_err(|e| e.to_string())?;
    
    let derived_key = DerivedKey { bytes: key_bytes};

    key_bytes.zeroize();

    Ok(derived_key)
}