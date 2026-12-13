# Haven Vault — Comprehensive System Design Specification

**Document Version:** 1.1  
**Status:** Approved & Definitive System Specification  
**Scope:** Core Architecture, Data Model, Cryptography, Engine Specification, Validation Layers, Cloud Synchronization, UI/UX Guidelines, and Feature Roadmap.

---

## Table of Contents
1. [Core Design Philosophy & Architectural Principles](#1-core-design-philosophy--architectural-principles)
2. [Vault Architecture & Data Model (Phase 1 Specification)](#2-vault-architecture--data-model-phase-1-specification)
3. [Cryptography & Security Architecture (Phase 2 Specification)](#3-cryptography--security-architecture-phase-2-specification)
4. [Application & Vault Engine Specification (Phases 3 & 4)](#4-application--vault-engine-specification-phases-3--4)
5. [Optional Cloud Synchronization Architecture](#5-optional-cloud-synchronization-architecture)
6. [UI/UX Design Direction & Strict Visual Guidelines](#6-uiux-design-direction--strict-visual-guidelines)
7. [Feature Roadmap & Priority Classification](#7-feature-roadmap--priority-classification)

---

## 1. Core Design Philosophy & Architectural Principles

Haven is an **offline-first, zero-knowledge, personal vault application** designed to store sensitive credentials, documents, and personal information.

### Non-Negotiable Core Architectural Rules
1. **One Vault = One Source of Truth**: All user data resides inside a single encrypted `.hvlt` vault file.
2. **One Active Vault = One Active Session**: Only one vault file and session may be open and unlocked at any given time.
3. **Offline-First & Zero-Knowledge**: Haven requires no accounts, no central servers, and no internet connection to operate.
4. **Master Password Authority**: Only the user's Master Password can decrypt the vault payload. The application or cloud storage provider never sees plaintext data or unencrypted keys.
5. **The Vault Engine is the Final Authority**: All modifications, validations, serialization, and save operations MUST pass through the Vault Engine. No client component may mutate storage files directly.
6. **Saving is a Transaction, Not a Write**: A save operation either succeeds 100% on disk or reverts completely in memory without corrupting existing files.
7. **Specification Defines Meaning, Never Presentation**: Presentation details (themes, icons, window sizes) belong to application settings, never the vault payload.

---

## 2. Vault Architecture & Data Model (Phase 1 Specification)

A `.hvlt` vault file consists of two primary parts: an **unencrypted but authenticated binary header** followed by an **authenticated encrypted payload**.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    UNENCRYPTED BINARY HEADER (42 Bytes)                 │
│  Magic Bytes (8B) | Format Ver (2B) | Vault UUID (16B) | Salt (16B)     │
├─────────────────────────────────────────────────────────────────────────┤
│                   AUTHENTICATED ENCRYPTED PAYLOAD                       │
│  XNonce (24B) + Ciphertext (VaultPayload JSON) + Poly1305 Tag (16B)     │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Unencrypted Binary Header Layout (42 Bytes)
* **Magic Bytes (8 bytes)**: ASCII string `HVLTv001` to identify valid Haven vault files.
* **Format Version (2 bytes)**: `u16` Little-Endian integer (Current version: `1`).
* **Vault UUID (16 bytes)**: Unique 128-bit identifier generated via OS CSPRNG during vault creation.
* **Argon2id Salt (16 bytes)**: Cryptographic salt generated via OS CSPRNG for key derivation.

### 2.2 Encrypted Vault Payload (`VaultPayload`)
The decrypted payload is structured as a versioned logical JSON object containing:

1. **Vault Metadata**:
   * `created_at`: Unix timestamp.
   * `modified_at`: Unix timestamp. (Note: Only metadata timestamps belong here. Recently-used history belongs to client app settings).
2. **Vault Settings**:
   * `auto_lock_minutes` (u32)
   * `backup_on_save` (bool)
   * `clipboard_clear_seconds` (u32)
3. **Categories**:
   * List of Category objects: `id` (UUID), `name` (String). Deleting a category unassigns it from items without deleting the items.
4. **Tags**:
   * List of Tag objects: `id` (UUID), `name` (String). Items reference Tag UUIDs.
5. **Attachments**:
   * Independent first-class objects: `id` (UUID), `filename`, `mime_type`, `created_at`, and raw binary `data`. Item fields reference attachments by UUID.
6. **Items (`Item`)**:
   * `id`: Unique UUID.
   * `type_id`: Item category type (`login`, `card`, `note`, `identity`, `server`, etc.).
   * `title`: Human-readable title.
   * `favorite`: Boolean flag for quick access.
   * `archived`: Boolean flag for archiving.
   * `deleted` / `deleted_at`: Soft-delete status (Trash).
   * `category_id`: Optional reference to Category UUID.
   * `tag_ids`: Vector of referenced Tag UUIDs.
   * `notes`: Markdown/text notes field.
   * `fields`: Array of typed field structures.
   * `history`: Array of `ItemHistoryEntry` snapshots recorded automatically when fields are modified.

### 2.3 Typed Fields Layout (`Field`)
Each field stores **exactly one** typed value:
* `id` (UUID), `label` (String), `display_order` (u32), `attributes`.
* `value`: Enum representing one of the following typed values:
  * `Text(String)`
  * `Password(String)`
  * `Username(String)`
  * `Url(String)`
  * `Note(String)`
  * `Totp(String)` (RFC 6238 TOTP seed)
  * `Date(i64)`
  * `Number(f64)`
  * `Boolean(bool)`

---

## 3. Cryptography & Security Architecture (Phase 2 Specification)

Haven employs modern, misuse-resistant cryptographic primitives.

```text
Master Password + Header Salt (16B)
            │
            ▼
    [ Argon2id KDF ]
            │
            ▼
   DerivedKey (32 Bytes)  ──────►  Memory Zeroization (ZeroizeOnDrop)
            │
            ▼
 [ XChaCha20-Poly1305 AEAD ]
  (Header passed as AAD)
```

### 3.1 Key Derivation Function (KDF)
* **Algorithm**: **Argon2id** (Memory-hard key derivation).
* **Inputs**: Master Password bytes + 16-byte Salt from the unencrypted header.
* **Output**: 32-byte (256-bit) `DerivedKey`.

### 3.2 Authenticated Encryption & Header Authentication
* **Cipher**: **XChaCha20-Poly1305** AEAD (Authenticated Encryption with Associated Data).
* **Nonce**: 24-byte random `XNonce` generated per encryption operation via OS CSPRNG.
* **Associated Data (AAD)**: The entire 42-byte binary header slice is passed as AAD during encryption and decryption. This guarantees header authentication — modifying header bytes (Vault UUID, Version, Salt) invalidates Poly1305 tag verification and causes decryption failure.
* **Unlock Verification**: Verification is performed strictly through successful authenticated decryption attempt. No separate password hash or verifier exists in the header.

### 3.3 RAM Security & Zeroization
* Encryption key structs (`DerivedKey`) implement Rust's `Zeroize` and `ZeroizeOnDrop` traits.
* Key memory is overwritten with zeros automatically when the vault is locked or the key struct drops out of scope.
* Automatic locking wipes RAM buffers and destroys session objects.

### 3.4 Master Password Change (Rekeying)
Changing the master password triggers a full vault re-encryption:
1. Generate a fresh 16-byte salt via OS CSPRNG.
2. Derive a new `DerivedKey` using Argon2id.
3. Update header with new salt.
4. Encrypt payload with new key and write to disk atomically.

### 3.5 Atomic File Operations
Saving uses atomic writes to prevent corrupt partial file writes:
1. Serialize and encrypt payload to temporary file `MyVault.hvlt.tmp`.
2. Flush to disk via `sync_all()`.
3. Atomically replace `MyVault.hvlt` via `fs::rename`.
4. Clean up temporary files on success.

---

## 4. Application & Vault Engine Specification (Phases 3 & 4)

### 4.1 Lifecycle State Machine
The Vault Engine follows a strict lifecycle state machine:

$$\text{Closed} \longrightarrow \text{Unlocking} \longrightarrow \text{Opened} \longleftrightarrow \text{Modified} \longrightarrow \text{Saving} \longrightarrow \text{Opened} \longrightarrow \text{Closed}$$

* **Closed**: Keys zeroized; payload wiped from memory.
* **Unlocking**: Read Header $\rightarrow$ Validate $\rightarrow$ Derive Key $\rightarrow$ Authenticate Header $\rightarrow$ Decrypt Payload $\rightarrow$ Deserialize $\rightarrow$ Build Search Index $\rightarrow$ Open Session.
* **Opened**: Active `VaultSession` in RAM.
* **Modified**: Data updated; `is_dirty` flag set.
* **Saving**: Transactional save to disk; clear dirty flag.
* **Crash Recovery**: Application crash recovery always defaults to starting in a new, locked session (`Closed`).

### 4.2 Strict Validation Layers
The Vault Engine enforces four distinct validation levels before executing any modification:
1. **Request Validation**: Validates caller parameters, payload formatting, and UUID syntax.
2. **Object Validation**: Validates item schemas, required fields, and data type boundaries.
3. **Relationship Validation**: Validates referential integrity (e.g. Category/Tag UUID references exist).
4. **Vault Validation**: Validates vault-wide structural rules and format consistency.

### 4.3 Forward Compatibility & Deterministic Repair
* **Forward Compatibility**: Unknown future fields encountered during deserialization are preserved to prevent data loss when opening newer vaults in older clients.
* **Deterministic Repair**: Safe deterministic repairs (e.g. cleaning orphaned tag references) are permitted; semantic guessing is strictly prohibited.

### 4.4 Engine Subsystems
1. **Vault Session Manager**: Handles in-memory CRUD, Trash/Restore/Purge, Favorites, Archiving, Duplication, Category/Tag cascades, and Attachment storage.
2. **In-Memory Search Engine**: Builds search index upon unlock; destroys index on lock.
3. **Import / Export Framework**: Adapter-based import/export supporting Bitwarden JSON, CSV, and Haven JSON formats.
4. **Security Audit Engine**: Performs vault security analysis (weak passwords, reused passwords, missing TOTP, duplicate titles).
5. **Transactional Rollback Buffer & Save Coalescing**:
   * **Rollback Buffer**: `VaultSession` preserves an in-memory snapshot prior to mutation. If serialization or disk write fails, changes roll back to the snapshot.
   * **Save Coalescing**: Rapid consecutive save triggers are queued serially to prevent file write races.
6. **Single-Instance Application Execution**: Enforced via `tauri-plugin-single-instance` to prevent concurrent local app processes from accessing the same vault file.

---

## 5. Optional Cloud Synchronization Architecture

Haven remains **100% offline-first**. Cloud synchronization is an optional, per-vault extension.

```text
Local .hvlt (Encrypted) ◄────── Sync Engine ──────► Google Drive "Haven Vaults" / .hvlt
                                    │
                         OS Secure Credential Storage
                     (Windows Credential Manager / DPAPI)
                                    │
                               OAuth Token
```

### 5.1 Architectural Constraints
1. **No Haven Server / Account**: No central databases, Haven logins, or proxy servers.
2. **Untrusted Storage**: Cloud storage (Google Drive) stores only the encrypted `.hvlt` file. Plaintext passwords, titles, or keys are never transmitted.
3. **Per-Vault Configuration**: Synchronization settings belong to the individual vault, not the application globally. A user can sync Vault A while Vault B remains 100% local.
4. **Device Authorization Boundary**:
   * Vault security = **Master Password**.
   * Cloud authorization = **OS Secure Credential Storage** (Windows Credential Manager / Keychain via `keyring` crate).
   * OAuth refresh tokens are **never** stored inside `.hvlt` or in unencrypted JSON files.
5. **Conflict Resolution**: Sync engine compares local vs remote MD5 checksums and modification timestamps. Manual confirmation is requested if unresolvable conflicts exist.

---

## 6. UI/UX Design Direction & Strict Visual Guidelines

Haven's UI is designed as a **quiet, personal desktop vault** — calm, warm, secure, deliberate, and tactile.

```text
┌─────────────────┬───────────────────────────────┬─────────────────────────────────────┐
│ SIDEBAR         │ ITEM INDEX LIST               │ DETAIL PANEL                        │
│                 │                               │                                     │
│   HAVEN         │   Search Vault...             │   Google Account                    │
│ ─────────────── │ ───────────────────────────── │ ─────────────────────────────────── │
│   All Vault     │ ★ Google                      │ USERNAME                            │
│ ★ Favorites     │   user@gmail.com    Login     │ user@gmail.com                Copy  │
│   Categories    │                               │ ─────────────────────────────────── │
│   Tags          │   Chase Sapphire              │ PASSWORD                            │
│   Security Audit│   •••• 4321         Card      │ ••••••••••••••••        Show  Copy  │
│   Settings      │                               │ ─────────────────────────────────── │
│   Cloud Sync    │   Wi-Fi Passwords             │ NOTES                               │
│                 │   Home Router       Note      │ Router admin IP: 192.168.1.1        │
└─────────────────┴───────────────────────────────┴─────────────────────────────────────┘
```

### 6.1 Color Palette & Visual Identity
* **Primary Brand Accent**: Warm Haven Orange (`#E05626` / `#F06529`). Used for selected navigation items, primary CTA buttons, active focus outlines, and small visual accents.
* **Background Neutrals**: Warm Off-White / Ivory for Light Mode (`#FAF8F5`), Dark Charcoal / Slate for Dark Mode (`#121417` / `#1A1D21`).
* **Identity Rule**: Preserve Haven's signature orange identity. Do NOT redesign into generic blue/gray password managers.

### 6.2 Strict Visual & UI Restrictions
To ensure Haven feels like a real, high-end desktop application and avoids generic AI-generated tropes:

1. 🚫 **NO EMOJIS AS INTERFACE DECORATION**: Emojis MUST NOT be used for navigation icons, button icons, section headers, or UI decoration. Use clean vector icons (e.g. Lucide / SVG icons).
2. 🚫 **NO OVER-NESTED CARDS ("EVERYTHING IS A CARD")**:
   * DO NOT place components inside floating rounded cards inside cards inside panels (`Panel -> Card -> Card -> Card`).
   * Detail views MUST use flat, clean sections separated by subtle 1px hairline dividers (`Section -> Content -> Divider -> Section`).
3. 🚫 **NO HEAVY SHADOWS OR GLOWING BORDER OUTLINES**:
   * Avoid exaggerated drop shadows, colored border glows, or neon accents.
   * Use flat boundaries, restrained depth, and subtle background contrast.
4. 🚫 **NO GENERIC AI SAAS DASHBOARD TROPES**:
   * No bento boxes stuffed with unrelated icons.
   * No pulsing dots or headline pills above title text.
   * No CSS gradient text fills across headline keywords.
   * No grid background patterns or particle mesh overlays.
   * No glassmorphism or excessive backdrop blur.
5. 🚫 **NO HACKER / CYBERSECURITY PARANOIA**:
   * Security should feel quiet and trustworthy. Avoid neon green security scores, shields everywhere, or aggressive lock imagery.
6. 📐 **RESTRAINED CORNER RADII**:
   * Main application panels: `10px – 14px`
   * Containers & Lists: `6px – 8px`
   * Controls & Inputs: `4px – 6px`
   * Pills (`border-radius: 9999px`): Reserved strictly for semantic tags or status indicators.

---

## 7. Feature Roadmap & Priority Classification

The architectural features of Haven are classified into active implementation priorities and deferred future items:

### 🟢 Active Priorities (Must Be Implemented in Core Engine / App)
1. **OS Secure Credential Storage (#3)**: Storing Google Drive OAuth refresh tokens in Windows Credential Manager / macOS Keychain via `keyring` crate instead of plaintext JSON files.
2. **Transaction Rollback Buffer & Save Coalescing (#5)**: In-memory snapshot rollback for `VaultSession` upon failed writes, combined with serial save queuing.
3. **Single-Instance Application Execution (#4)**: Enforcing single-instance desktop execution via `tauri-plugin-single-instance`.

### 🟡 Deferred / Low Priority / Future Roadmap Items
1. **Browser Extension IPC Protocol Bridge (#1)**: Local Native Messaging / IPC channel for browser extensions to auto-fill credentials without opening `.hvlt` directly. *(Deferred to future release)*.
2. **Permission-based Plugin Framework (#2)**: Sandboxed third-party plugin manager and permission engine. *(Deferred to future release)*.
3. **Dynamic Smart Collections UI (#6)**: Live, saved dynamic search queries in sidebar (e.g. "Expiring Passwords", "Weak Passwords"). *(Deferred to low priority UI polish)*.
4. **Mobile Client Cross-Platform Target**: Shared `.hvlt` file implementation target for mobile platforms (Android/iOS). *(Deferred to future release)*.
