import React, { useState } from 'react';
import type { AppPreferences, ThemeMode } from '../../types/vault';

interface SettingsModalProps {
  open: boolean;
  prefs: AppPreferences;
  onUpdatePrefs: (patch: Partial<AppPreferences>) => void;
  onClearRecentVaults: () => void;
  onClose: () => void;
}

type SettingsTab = 'security' | 'appearance' | 'sync' | 'vault' | 'about';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  prefs,
  onUpdatePrefs,
  onClearRecentVaults,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('security');

  if (!open) return null;

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="bezel-shell modal-shell settings-modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="bezel-core modal-core">
          <div className="modal-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                className="audit-crest-icon"
                style={{
                  width: 36,
                  height: 36,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 8,
                  background: 'var(--accent-wash)',
                  color: 'var(--accent)',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </div>
              <div>
                <h3 style={{ margin: '0 0 2px' }}>Preferences &amp; Settings</h3>
                <span className="field-help">Security controls and vault configuration</span>
              </div>
            </div>
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="fluid-tab-bar settings-tab-bar">
            {(['security', 'appearance', 'sync', 'vault', 'about'] as SettingsTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`fluid-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'security' && 'Security'}
                {tab === 'appearance' && 'Appearance'}
                {tab === 'sync' && 'Cloud & Sync'}
                {tab === 'vault' && 'Vault & Key'}
                {tab === 'about' && 'About'}
              </button>
            ))}
          </div>

          <div className="modal-body settings-modal-body">
            {activeTab === 'security' && (
              <div className="settings-tab-pane active">
                <div className="settings-group-card">
                  <div className="setting-row-flex">
                    <div>
                      <h4 className="settings-section-title">Inactivity Auto-Lock</h4>
                      <p className="settings-section-desc">Warns 15 seconds before locking when no interaction occurs.</p>
                    </div>
                    <select
                      className="select-field"
                      style={{ width: 140, minHeight: 38, height: 38 }}
                      value={prefs.autoLockMinutes}
                      onChange={(e) => onUpdatePrefs({ autoLockMinutes: Number(e.target.value) })}
                    >
                      <option value={0}>Never</option>
                      <option value={1}>1 minute</option>
                      <option value={5}>5 minutes</option>
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={60}>1 hour</option>
                    </select>
                  </div>
                </div>

                <div className="settings-group-card">
                  <div className="setting-row-flex">
                    <div>
                      <h4 className="settings-section-title">Auto-Clear Clipboard</h4>
                      <p className="settings-section-desc">Erase copied passwords from clipboard after timeout.</p>
                    </div>
                    <select
                      className="select-field"
                      style={{ width: 140, minHeight: 38, height: 38 }}
                      value={prefs.clipboardClearSeconds}
                      onChange={(e) => onUpdatePrefs({ clipboardClearSeconds: Number(e.target.value) })}
                    >
                      <option value={0}>Never</option>
                      <option value={30}>30 seconds</option>
                      <option value={60}>60 seconds</option>
                      <option value={120}>2 minutes</option>
                    </select>
                  </div>
                </div>

                <div className="settings-group-card">
                  <div className="setting-row-flex">
                    <div>
                      <h4 className="settings-section-title">Lock When Switching Away</h4>
                      <p className="settings-section-desc">Automatically lock when switching to another window or minimizing the app.</p>
                    </div>
                    <label className="switch-control">
                      <input
                        type="checkbox"
                        checked={prefs.lockOnBlur}
                        onChange={(e) => onUpdatePrefs({ lockOnBlur: e.target.checked })}
                      />
                      <span className="switch-slider" />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="settings-tab-pane active">
                <div className="settings-group-card">
                  <div className="setting-row-flex">
                    <div>
                      <h4 className="settings-section-title">Color Theme</h4>
                      <p className="settings-section-desc">Choose your preferred desktop visual appearance.</p>
                    </div>
                    <select
                      className="select-field"
                      style={{ width: 140, minHeight: 38, height: 38 }}
                      value={prefs.theme}
                      onChange={(e) => onUpdatePrefs({ theme: e.target.value as ThemeMode })}
                    >
                      <option value="system">Match System</option>
                      <option value="light">Light Mode</option>
                      <option value="dark">Dark Mode</option>
                    </select>
                  </div>
                </div>

                <div className="settings-group-card">
                  <div className="setting-row-flex">
                    <div>
                      <h4 className="settings-section-title">Item List Username Subtitle</h4>
                      <p className="settings-section-desc">Show username / account info directly under item titles.</p>
                    </div>
                    <label className="switch-control">
                      <input
                        type="checkbox"
                        checked={prefs.showUsernameInList}
                        onChange={(e) => onUpdatePrefs({ showUsernameInList: e.target.checked })}
                      />
                      <span className="switch-slider" />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sync' && (
              <div className="settings-tab-pane active">
                <div className="settings-group-card">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 8,
                        background: 'var(--surface-strong)',
                        border: '1px solid var(--line)',
                        display: 'grid',
                        placeItems: 'center',
                        color: 'var(--ink-soft)',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <h4 className="settings-section-title">Vault is Local-Only</h4>
                        <span className="unavailable-badge">Not Yet Available</span>
                      </div>
                      <p className="settings-section-desc" style={{ marginTop: 4 }}>
                        Cloud synchronization (Google Drive) is not yet implemented in Havens. Your vault remains stored exclusively on your local device.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'vault' && (
              <div className="settings-tab-pane active">
                <div className="settings-group-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h4 className="settings-section-title">Change Master Password</h4>
                    <span className="unavailable-badge">Not Yet Available</span>
                  </div>
                  <p className="settings-section-desc">
                    Master password rotation is not yet exposed by the Havens backend.
                  </p>
                  <button
                    type="button"
                    className="pill-cta-btn btn-secondary-terracotta btn-sm"
                    disabled
                    style={{ alignSelf: 'flex-start' }}
                  >
                    Re-encrypt Vault
                  </button>
                </div>

                <div className="settings-group-card">
                  <h4 className="settings-section-title">Cryptography Parameters</h4>
                  <div className="crypto-meta-grid">
                    <div className="crypto-meta-cell">
                      <span className="crypto-meta-label">KDF</span>
                      <span className="crypto-meta-val">Argon2id</span>
                    </div>
                    <div className="crypto-meta-cell">
                      <span className="crypto-meta-label">Cipher</span>
                      <span className="crypto-meta-val">ChaCha20-Poly1305 (256-bit AEAD)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'about' && (
              <div className="settings-tab-pane active">
                <div className="settings-group-card" style={{ textAlign: 'center', padding: '24px 16px' }}>
                  <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--ink)', letterSpacing: '-0.04em' }}>
                    HAVEN VAULT
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', marginTop: 2, fontWeight: 700 }}>
                    v0.1.0 • Havens Desktop
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--ink-soft)', maxWidth: 380, margin: '12px auto 0', lineHeight: 1.6 }}>
                    Zero-knowledge, offline-first local credential vault built in Rust with memory-safe cryptographic primitives and Tauri 2.
                  </p>
                </div>

                <div className="settings-group-card">
                  <div className="setting-row-flex">
                    <div>
                      <h4 className="settings-section-title">Recent Vaults Cache</h4>
                      <p className="settings-section-desc">Clear the list of remembered vault file paths from this device.</p>
                    </div>
                    <button
                      type="button"
                      className="pill-cta-btn btn-secondary-terracotta btn-sm"
                      onClick={onClearRecentVaults}
                    >
                      Clear History
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="modal-foot">
            <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
