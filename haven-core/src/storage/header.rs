use uuid::Uuid;

pub const MAGIC_BYTES: &[u8; 5] = b"HAVEN";
pub const HEADER_SIZE: usize = 67;
pub const BASE_HEADER_SIZE: usize = 67;
pub const MIN_HEADER_SIZE: usize = BASE_HEADER_SIZE + 2;
pub const MAX_HINT_LEN: usize = 256;

#[derive(Debug, Clone, PartialEq)]
pub struct VaultHeader {
    pub magic: [u8; 5],
    pub version: u16,
    pub vault_id: Uuid,
    pub salt: [u8; 16],
    pub nonce: [u8; 12],
    pub reserved: [u8; 16],
    pub hint: String,
}

impl VaultHeader {
    pub fn new(vault_id: Uuid, salt:[u8; 16], nonce: [u8; 12], hint: Option<String>) -> Result<Self, String> {
        let clean_hint = hint.unwrap_or_default().trim().to_string();
        if clean_hint.len() > MAX_HINT_LEN {
            return Err(format!("Vault hint must be at most {} bytes", MAX_HINT_LEN));
        }
        Ok(Self {
            magic: *MAGIC_BYTES,
            version: 1,
            vault_id,
            salt,
            nonce,
            reserved: [0u8; 16],
            hint: clean_hint,
        })
    }

    pub fn to_bytes(&self) -> Vec<u8> {
        let hint_bytes = self.hint.as_bytes();
        let hint_len = hint_bytes.len() as u16;
        let mut header_bytes = Vec::with_capacity(MIN_HEADER_SIZE + hint_bytes.len());
        header_bytes.extend_from_slice(&self.magic);
        header_bytes.extend_from_slice(&self.version.to_le_bytes());
        header_bytes.extend_from_slice(self.vault_id.as_bytes());
        header_bytes.extend_from_slice(&self.salt);
        header_bytes.extend_from_slice(&self.nonce);
        header_bytes.extend_from_slice(&self.reserved);
        header_bytes.extend_from_slice(&hint_len.to_le_bytes());
        header_bytes.extend_from_slice(hint_bytes);
        return header_bytes;
    }

    pub fn from_bytes(bytes: &[u8]) -> Result<(VaultHeader, usize), String> {
        if bytes.len() < MIN_HEADER_SIZE {
            return Err("Header too short".to_string());
        }
        let magic: [u8; 5] = bytes[0..5].try_into().unwrap();
        if &magic != MAGIC_BYTES {
            return Err("Invalid vault header magic bytes".to_string());
        }
        let version = u16::from_le_bytes(bytes[5..7].try_into().unwrap());
        let vault_id = Uuid::from_slice(&bytes[7..23]).map_err(|e| format!("Invalid Vault UUID: {}", e))?;
        let salt: [u8; 16] = bytes[23..39].try_into().unwrap();
        let nonce: [u8; 12] = bytes[39..51].try_into().unwrap();
        let reserved: [u8; 16] = bytes[51..67].try_into().unwrap();
        let hint_len = u16::from_le_bytes(bytes[67..69].try_into().unwrap()) as usize;
        if hint_len > MAX_HINT_LEN {
            return Err("Vault hint exceeds maximum allowed length".to_string());
        }
        let total_header_len = MIN_HEADER_SIZE + hint_len;
        if bytes.len() < total_header_len {
            return Err("Header truncated before hint end".to_string());
        }
        let hint = String::from_utf8(bytes[69..total_header_len].to_vec()).map_err(|e| format!("Invalid Vault Hint: {}", e))?;
        Ok((
            VaultHeader { magic, version, vault_id, salt, nonce, reserved, hint }, total_header_len,
        ))
    }
}