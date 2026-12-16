import React, { useState, useRef } from 'react';
import type { RecentVault } from '../types/vault';
import { tauriApi } from '../api/tauri';
import { evaluatePasswordStrength } from '../utils/password';
import { HintSetupModal } from './modals/HintSetupModal';
import { EyeIcon } from './ActionIcons';

interface AuthScreenProps {
  recentVaults: RecentVault[];
  onRemoveRecentVault: (path: string) => void;
  onUnlockVault: (path: string, password: string) => Promise<void>;
  onCreateVault: (
    path: string,
    password: string,
    vaultName: string,
    hint: string | null,
  ) => Promise<void>;
  onToggleTheme: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  recentVaults,
  onRemoveRecentVault,
  onUnlockVault,
  onCreateVault,
  onToggleTheme,
}) => {
  const [activeTab, setActiveTab] = useState<'unlock' | 'create'>('unlock');
  const [unlockPath, setUnlockPath] = useState('');
  const [unlockPassword, setUnlockPassword] = useState('');
  const [showUnlockPass, setShowUnlockPass] = useState(false);
  const [vaultHint, setVaultHint] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [hintRevealed, setHintRevealed] = useState(false);

  const [createPath, setCreatePath] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createConfirm, setCreateConfirm] = useState('');
  const [showCreatePass, setShowCreatePass] = useState(false);
  const [hintModalOpen, setHintModalOpen] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [isBusy, setIsBusy] = useState(false);

  const unlockPassInputRef = useRef<HTMLInputElement>(null);

  const triggerError = (msg: string) => {
    const lower = msg.toLowerCase();
    let friendly = msg;
    if (lower.includes('decryption failed')) {
      friendly = 'Incorrect Master Password, or this vault file has been modified.';
    } else if (lower.includes('invalid vault header') || lower.includes('header too short')) {
      friendly = 'This file is not a valid Havens (.hvlt) vault.';
    } else if (lower.includes('no such file') || lower.includes('cannot find the file')) {
      friendly = 'Vault file could not be found at that path.';
    }
    setErrorMsg(friendly);
    setShakeKey((k) => k + 1);
  };

  const selectUnlockPath = async (path: string, verifyExists = false) => {
    if (verifyExists) {
      const exists = await tauriApi.checkVaultExists(path);
      if (!exists) {
        triggerError(`Vault file does not exist at "${path}". It may have been moved or deleted.`);
        return;
      }
    }

    setUnlockPath(path);
    setErrorMsg('');
    setFailedAttempts(0);
    setHintRevealed(false);
    setVaultHint(null);
    setTimeout(() => unlockPassInputRef.current?.focus(), 50);

    try {
      const hint = await tauriApi.getVaultHint(path);
      setVaultHint(hint);
    } catch {
      setVaultHint(null);
    }
  };

  const handleBrowsePath = async (mode: 'unlock' | 'create') => {
    setErrorMsg('');
    try {
      const selected = await tauriApi.chooseVaultPath(mode);
      if (!selected) return;
      if (mode === 'unlock') {
        await selectUnlockPath(selected);
      } else {
        setCreatePath(selected);
      }
    } catch (err) {
      triggerError(String(err));
    }
  };

  const handleUnlockCta = async () => {
    if (!unlockPath.trim()) {
      await handleBrowsePath('unlock');
      return;
    }
    if (!unlockPassword) {
      triggerError('Please enter your Master Password.');
      unlockPassInputRef.current?.focus();
      return;
    }
    setIsBusy(true);
    setErrorMsg('');
    try {
      await onUnlockVault(unlockPath.trim(), unlockPassword);
      setUnlockPassword('');
      setFailedAttempts(0);
      setHintRevealed(false);
    } catch (err) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      triggerError(String(err));
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateVault = () => {
    if (!createPath.trim()) {
      triggerError('Please choose a file path for your new vault.');
      return;
    }
    if (createPassword.length < 6) {
      triggerError('Master Password must be at least 6 characters.');
      return;
    }
    if (createPassword !== createConfirm) {
      triggerError('Master Passwords do not match.');
      return;
    }
    setErrorMsg('');
    setHintModalOpen(true);
  };

  const handleConfirmCreateWithHint = async (hint: string | null) => {
    const fileName = createPath.split(/[/\\]/).pop() || 'Haven_Vault.hvlt';
    const vaultName = fileName.replace(/\.hvlt$/i, '') || 'Haven Vault';

    setIsBusy(true);
    setErrorMsg('');
    try {
      await onCreateVault(createPath.trim(), createPassword, vaultName, hint);
      setHintModalOpen(false);
      setCreatePassword('');
      setCreateConfirm('');
    } catch (err) {
      setHintModalOpen(false);
      triggerError(String(err));
    } finally {
      setIsBusy(false);
    }
  };

  const selectedFileName = unlockPath.split(/[/\\]/).pop() || 'vault.hvlt';
  const createStrength = evaluatePasswordStrength(createPassword);

  return (
    <div id="auth-screen" className="screen active">
      <div className="auth-hero-container">
        <div className="brand-hero">
          <button
            className="auth-theme-toggle"
            type="button"
            onClick={onToggleTheme}
            aria-label="Switch theme"
          >
            <svg className="theme-icon-sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
            <svg className="theme-icon-moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </button>

          <div className="brand-mark">
            <img
              src="/logo_white_transparent_bg.png"
              alt="Haven"
              width={36}
              height={36}
              style={{ objectFit: 'contain', display: 'block' }}
            />
          </div>
          <h1 className="brand-heading">HAVEN</h1>
          <p className="brand-subtext">Offline, zero-knowledge password vault.</p>
        </div>

        <div className="bezel-shell auth-shell">
          <div key={shakeKey} className={`bezel-core auth-core ${errorMsg ? 'shake-error' : ''}`}>
            <div className="fluid-tab-bar" role="tablist" aria-label="Vault authentication">
              <button
                id="auth-tab-unlock"
                type="button"
                role="tab"
                aria-selected={activeTab === 'unlock'}
                aria-controls="auth-panel-unlock"
                tabIndex={activeTab === 'unlock' ? 0 : -1}
                className={`fluid-tab ${activeTab === 'unlock' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('unlock');
                  setErrorMsg('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
                    e.preventDefault();
                    setActiveTab('create');
                    setErrorMsg('');
                    document.getElementById('auth-tab-create')?.focus();
                  }
                }}
              >
                <span>Unlock Vault</span>
              </button>
              <button
                id="auth-tab-create"
                type="button"
                role="tab"
                aria-selected={activeTab === 'create'}
                aria-controls="auth-panel-create"
                tabIndex={activeTab === 'create' ? 0 : -1}
                className={`fluid-tab ${activeTab === 'create' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('create');
                  setErrorMsg('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
                    e.preventDefault();
                    setActiveTab('unlock');
                    setErrorMsg('');
                    document.getElementById('auth-tab-unlock')?.focus();
                  }
                }}
              >
                <span>Create Vault</span>
              </button>
            </div>

            {activeTab === 'unlock' && (
              <div id="auth-panel-unlock" role="tabpanel" aria-labelledby="auth-tab-unlock" className="auth-tab-content active">
                {recentVaults.length > 0 && !unlockPath && (
                  <div className="field-group">
                    <span className="field-label-text">Recent Vaults</span>
                    <div className="recent-vaults-list">
                      {recentVaults.map((rv) => {
                        const filename = rv.path.split(/[/\\]/).pop() || rv.path;
                        return (
                          <div key={rv.path} className="recent-vault-entry">
                            <button
                              type="button"
                              className="recent-vault-main-btn"
                              title={rv.path}
                              onClick={() => selectUnlockPath(rv.path, true)}
                            >
                              <span className="recent-vault-name">{filename}</span>
                              <span className="recent-vault-meta">{rv.path}</span>
                            </button>
                            <span className={`recent-vault-tag ${rv.label === 'Created' ? 'tag-created' : 'tag-recent'}`}>
                              {rv.label}
                            </span>
                            <button
                              type="button"
                              className="recent-vault-remove-btn"
                              aria-label={`Remove ${filename} from recent list`}
                              title="Remove from recent list"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveRecentVault(rv.path);
                              }}
                            >
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!unlockPath ? (
                  <div className="field-group">
                    <label htmlFor="unlock-path" className="field-label-text">Vault Storage Path (.hvlt)</label>
                    <div className="nested-input-box">
                      <svg className="input-icon-left" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <input
                        type="text"
                        id="unlock-path"
                        value={unlockPath}
                        placeholder="Choose an existing Haven Vault (.hvlt)"
                        readOnly
                        onClick={() => handleBrowsePath('unlock')}
                      />
                      <button className="path-picker-btn" type="button" onClick={() => handleBrowsePath('unlock')}>
                        Browse
                      </button>
                    </div>
                    <span className="field-help">Select an existing Haven vault file from your device.</span>
                  </div>
                ) : (
                  <div className="field-group">
                    <div className="unlock-selected-vault-chip">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <span className="chip-filename" title={unlockPath}>{selectedFileName}</span>
                      <button
                        type="button"
                        className="chip-clear-btn"
                        aria-label="Change vault file"
                        onClick={() => {
                          setUnlockPath('');
                          setUnlockPassword('');
                          setVaultHint(null);
                          setFailedAttempts(0);
                          setHintRevealed(false);
                          setErrorMsg('');
                        }}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>

                    <label htmlFor="unlock-password" className="field-label-text">Master Password</label>
                    <div className="nested-input-box">
                      <svg className="input-icon-left" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="11" width="18" height="11" rx="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      <input
                        ref={unlockPassInputRef}
                        type={showUnlockPass ? 'text' : 'password'}
                        id="unlock-password"
                        value={unlockPassword}
                        placeholder="Enter Master Password"
                        onChange={(e) => setUnlockPassword(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleUnlockCta();
                        }}
                      />
                      <button
                        type="button"
                        className="eye-toggle-btn"
                        aria-label={showUnlockPass ? 'Hide master password' : 'Show master password'}
                        aria-pressed={showUnlockPass}
                        title={showUnlockPass ? 'Hide password' : 'Show password'}
                        onClick={() => setShowUnlockPass((v) => !v)}
                      >
                        <EyeIcon open={showUnlockPass} />
                      </button>
                    </div>
                  </div>
                )}

                {unlockPath && (
                  <button
                    type="button"
                    className="pill-cta-btn btn-primary-terracotta"
                    style={{ width: '100%' }}
                    disabled={isBusy}
                    onClick={handleUnlockCta}
                  >
                    <span className="btn-label-text">
                      {isBusy ? 'Unlocking...' : 'Unlock Vault'}
                    </span>
                  </button>
                )}
              </div>
            )}

            {activeTab === 'create' && (
              <div id="auth-panel-create" role="tabpanel" aria-labelledby="auth-tab-create" className="auth-tab-content active">
                <div className="field-group">
                  <label htmlFor="create-path" className="field-label-text">New Vault File Path (.hvlt)</label>
                  <div className="nested-input-box">
                    <svg className="input-icon-left" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <input
                      type="text"
                      id="create-path"
                      value={createPath}
                      placeholder="Choose where to save your .hvlt file"
                      readOnly
                      onClick={() => handleBrowsePath('create')}
                    />
                    <button className="path-picker-btn" type="button" onClick={() => handleBrowsePath('create')}>
                      Browse
                    </button>
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor="create-password" className="field-label-text">Create Master Password</label>
                  <div className="nested-input-box">
                    <svg className="input-icon-left" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <input
                      type={showCreatePass ? 'text' : 'password'}
                      id="create-password"
                      value={createPassword}
                      placeholder="At least 6 characters (12+ recommended)"
                      onChange={(e) => setCreatePassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="eye-toggle-btn"
                      aria-label={showCreatePass ? 'Hide master password' : 'Show master password'}
                      aria-pressed={showCreatePass}
                      title={showCreatePass ? 'Hide password' : 'Show password'}
                      onClick={() => setShowCreatePass((v) => !v)}
                    >
                      <EyeIcon open={showCreatePass} />
                    </button>
                  </div>
                  {createPassword.length > 0 && (
                    <div className="auth-strength-row">
                      <span>
                        {createPassword.length < 12 || createStrength.score <= 2
                          ? 'Recommended: 12+ characters with mixed case, numbers & symbols.'
                          : 'Strong master password.'}
                      </span>
                      <span className="auth-strength-badge" style={{ color: createStrength.color }}>
                        {createStrength.label}
                      </span>
                    </div>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor="create-confirm" className="field-label-text">Confirm Master Password</label>
                  <div className="nested-input-box">
                    <svg className="input-icon-left" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <input
                      type={showCreatePass ? 'text' : 'password'}
                      id="create-confirm"
                      value={createConfirm}
                      placeholder="Re-enter master password"
                      onChange={(e) => setCreateConfirm(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateVault();
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="pill-cta-btn btn-primary-terracotta"
                  style={{ width: '100%' }}
                  disabled={isBusy}
                  onClick={handleCreateVault}
                >
                  <span className="btn-label-text">{isBusy ? 'Creating...' : 'Create Vault'}</span>
                  <span className="btn-trailing-icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
              </div>
            )}

            {errorMsg && <div className="status-callout error-callout" role="alert">{errorMsg}</div>}

            {activeTab === 'unlock' && unlockPath && vaultHint && failedAttempts >= 2 && !hintRevealed && (
              <button
                type="button"
                className="vault-hint-prompt-btn"
                onClick={() => setHintRevealed(true)}
              >
                Show password hint
              </button>
            )}

            {activeTab === 'unlock' && unlockPath && vaultHint && hintRevealed && (
              <div className="vault-hint-callout">
                <div className="vault-hint-header">
                  <span className="vault-hint-label">Password Hint</span>
                  <button
                    type="button"
                    className="vault-hint-hide-btn"
                    onClick={() => setHintRevealed(false)}
                  >
                    Hide
                  </button>
                </div>
                <p className="vault-hint-text">{vaultHint}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <HintSetupModal
        open={hintModalOpen}
        masterPassword={createPassword}
        isBusy={isBusy}
        onClose={() => setHintModalOpen(false)}
        onConfirmCreate={handleConfirmCreateWithHint}
      />
    </div>
  );
};
