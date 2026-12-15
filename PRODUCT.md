# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Privacy-conscious individuals and developers managing personal and work credentials offline.

## Product Purpose

Provide a quiet, zero-knowledge, offline-first personal vault for storing, organizing, and auditing sensitive credentials, secrets, and secure notes inside a single encrypted `.hvlt` file.

## Positioning

A 100% local, single-file (`.hvlt`) zero-knowledge vault with no Haven accounts and no central application servers. Future cloud synchronization will connect only to user-owned storage (such as the user's own Google Drive or a user-owned server), storing only the encrypted `.hvlt` file.

## Operating Context

- Desktop-first Tauri 2 application (currently targeting Windows first, with broader desktop platforms planned).
- Operates offline on a single active unlocked vault session at a time (`One Vault = One Source of Truth`).
- Guided by `system_design.md` (architecture/cryptography) and `design.md` (desktop visual philosophy).

## Capabilities and Constraints

- **Implemented capabilities:**
  - Vault creation and unlock using Argon2id KDF and ChaCha20-Poly1305 AEAD (`haven-core`).
  - Optional Master Password hint stored in the unencrypted `.hvlt` header (deliberate creation warning; click-to-reveal after 2+ failed unlock attempts).
  - Item management (Logins, Secure Notes, Credit Cards, Servers/SSH, and typed custom fields: text, password, TOTP, URL, note, number).
  - Organization via categories, tags, favorites, archive, live search, and sorting.
  - Client-side Password Generator (random & pronounceable) and Security Health Audit.
  - Security timers: inactivity auto-lock (with 15s advance warning), background clipboard auto-clear, and lock when switching away.
- **Hard constraints:**
  - Master Password is the sole recovery authority — there is no password reset or recovery mechanism.
  - No Haven-hosted backend, accounts, or telemetry servers.
  - Atomic `.tmp` + rename file saves; plaintext keys and secrets are zeroized on lock.
- **Planned / not yet active in Havens:**
  - User-owned cloud sync (Google Drive or user-owned server).
  - Master Password rekeying, encrypted file attachments, Trash/soft-delete, and Import/Export UI (hidden for now).

## Brand Commitments

- **Name:** Haven / Havens
- **Assets:** `ui/public/logo_*.png`
- **Voice & Identity:** Warm, mature, quiet, and deliberate desktop tool — never playful SaaS or cybersecurity paranoia.

## Evidence on Hand

- Architecture specification: `system_design.md`
- UI/UX direction: `design.md`
- UI refinement plan: `UI_REFINEMENT_PLAN.md`
- Brand logo assets: `ui/public/logo_orange_transparent_bg.png`, `ui/public/logo_white_transparent_bg.png`, `ui/public/logo_white_orange_bg.png`

## Product Principles

1. **One Vault, One Source of Truth:** All user vault data lives inside a single encrypted `.hvlt` file.
2. **Offline-First & Zero-Knowledge:** Haven requires no accounts, no central servers, and no internet connection.
3. **Master Password Authority:** Only the Master Password decrypts the vault; optional hints must be created deliberately with clear unencrypted-storage warnings.
4. **User-Owned Sync Only:** Future sync connects strictly to user-owned storage (Google Drive or user-owned servers), never an app-owned server.
5. **Quiet Protection:** Communicate security through predictable, reliable behavior rather than visual alarmism.
