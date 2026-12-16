import React, { useState } from 'react';
import type { AppPreferences, ThemeMode } from '../../types/vault';
import { Modal } from './Modal';

interface SettingsModalProps {
  open: boolean;
  prefs: AppPreferences;
  onUpdatePrefs: (patch: Partial<AppPreferences>) => void;
  onClearRecentVaults: () => void;
  onClose: () => void;
}

type SettingsTab = 'security' | 'appearance' | 'about';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  prefs,
  onUpdatePrefs,
  onClearRecentVaults,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('security');

  return (
    <Modal
      open={open}
      labelledBy="settings-modal-title"
      shellClassName="settings-modal-shell"
      onClose={onClose}
    >
      <div className="modal-head">
        <div>
          <h3 id="settings-modal-title" style={{ margin: '0 0 2px' }}>Preferences &amp; Settings</h3>
          <span className="field-help">Security controls and vault configuration</span>
        </div>
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="fluid-tab-bar settings-tab-bar" role="tablist" aria-label="Settings sections">
        {(['security', 'appearance', 'about'] as SettingsTab[]).map((tab, idx, all) => (
          <button
            key={tab}
            id={`settings-tab-${tab}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            aria-controls={`settings-panel-${tab}`}
            tabIndex={activeTab === tab ? 0 : -1}
            className={`fluid-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
            onKeyDown={(e) => {
              let nextIdx = -1;
              if (e.key === 'ArrowRight') nextIdx = (idx + 1) % all.length;
              else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + all.length) % all.length;
              else if (e.key === 'Home') nextIdx = 0;
              else if (e.key === 'End') nextIdx = all.length - 1;
              if (nextIdx >= 0) {
                e.preventDefault();
                const nextTab = all[nextIdx];
                setActiveTab(nextTab);
                document.getElementById(`settings-tab-${nextTab}`)?.focus();
              }
            }}
          >
            {tab === 'security' && 'Security'}
            {tab === 'appearance' && 'Appearance'}
            {tab === 'about' && 'Vault & About'}
          </button>
        ))}
      </div>

      <div className="modal-body settings-modal-body">
        {activeTab === 'security' && (
          <div id="settings-panel-security" role="tabpanel" aria-labelledby="settings-tab-security" className="settings-tab-pane active">
            <div className="settings-group-card">
              <div className="setting-row-flex">
                <div>
                  <label htmlFor="pref-autolock-select" className="settings-section-title">Inactivity Auto-Lock</label>
                  <p className="settings-section-desc">Warns 15 seconds before locking when no interaction occurs.</p>
                </div>
                <select
                  id="pref-autolock-select"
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
                  <label htmlFor="pref-clipboard-select" className="settings-section-title">Auto-Clear Clipboard</label>
                  <p className="settings-section-desc">Erase copied passwords from clipboard after timeout.</p>
                </div>
                <select
                  id="pref-clipboard-select"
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
                  <p className="settings-section-desc">Auto-saves edits and locks when switching to another window or minimizing.</p>
                </div>
                <label className="switch-control">
                  <input
                    type="checkbox"
                    aria-label="Lock when switching away"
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
          <div id="settings-panel-appearance" role="tabpanel" aria-labelledby="settings-tab-appearance" className="settings-tab-pane active">
            <div className="settings-group-card">
              <div className="setting-row-flex">
                <div>
                  <label htmlFor="pref-theme-select" className="settings-section-title">Color Theme</label>
                  <p className="settings-section-desc">Choose your preferred desktop visual appearance.</p>
                </div>
                <select
                  id="pref-theme-select"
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
                    aria-label="Show username subtitle in item list"
                    checked={prefs.showUsernameInList}
                    onChange={(e) => onUpdatePrefs({ showUsernameInList: e.target.checked })}
                  />
                  <span className="switch-slider" />
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div id="settings-panel-about" role="tabpanel" aria-labelledby="settings-tab-about" className="settings-tab-pane active">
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

            <div className="settings-group-card" style={{ paddingTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                <span className="settings-section-title">Haven Vault</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-faint)' }}>
                  v0.1.0 • Local Desktop
                </span>
              </div>
              <p className="settings-section-desc" style={{ margin: 0 }}>
                Offline-first local vault built with Rust and Tauri 2.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="modal-foot">
        <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={onClose}>
          Done
        </button>
      </div>
    </Modal>
  );
};
