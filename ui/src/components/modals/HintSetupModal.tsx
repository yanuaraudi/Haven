import React, { useEffect, useState } from 'react';

interface HintSetupModalProps {
  open: boolean;
  masterPassword: string;
  isBusy: boolean;
  onClose: () => void;
  onConfirmCreate: (hint: string | null) => Promise<void>;
}

const MAX_HINT_LENGTH = 256;

export const HintSetupModal: React.FC<HintSetupModalProps> = ({
  open,
  masterPassword,
  isBusy,
  onClose,
  onConfirmCreate,
}) => {
  const [hint, setHint] = useState('');

  useEffect(() => {
    if (open) setHint('');
  }, [open]);

  if (!open) return null;

  const trimmed = hint.trim();
  const normalizedHint = trimmed.toLowerCase();
  const normalizedPass = masterPassword.toLowerCase();

  const containsPassword =
    trimmed.length > 0 &&
    normalizedPass.length > 0 &&
    (normalizedHint.includes(normalizedPass) ||
      (trimmed.length >= 4 && normalizedPass.includes(normalizedHint)));

  const canSaveWithHint = trimmed.length > 0 && !containsPassword && !isBusy;

  return (
    <div
      className="modal-overlay active"
      role="dialog"
      aria-modal="true"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div className="bezel-shell modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="bezel-core modal-core">
          <div className="modal-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="confirmation-icon-plate plate-warning">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <div>
                <h3 style={{ margin: '0 0 2px' }}>Master Password Hint</h3>
                <span className="field-help">Optional — take a moment before creating your vault</span>
              </div>
            </div>
            <button
              type="button"
              className="close-btn"
              disabled={isBusy}
              onClick={onClose}
              aria-label="Close"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="modal-body">
            <div className="settings-group-card">
              <h4 className="settings-section-title">No Password Recovery</h4>
              <p className="settings-section-desc">
                Haven is zero-knowledge. There is no password reset or backup key — if you forget your Master Password, your vault cannot be recovered.
              </p>
              <p className="settings-section-desc" style={{ marginTop: 2 }}>
                <strong>Important:</strong> If you set a hint, it is stored <strong>unencrypted</strong> in the <code>.hvlt</code> file header so it can be shown after failed unlock attempts. Anyone with access to the file can read it.
              </p>
            </div>

            <div className="settings-group-card">
              <h4 className="settings-section-title">How to Write a Safe Hint</h4>
              <ul className="hint-guide-list">
                <li><strong>Do:</strong> Use a personal memory cue only you understand (e.g. <em>&ldquo;First concert + childhood street&rdquo;</em>).</li>
                <li><strong>Don&apos;t:</strong> Include your password, partial characters, or obvious answers.</li>
              </ul>
            </div>

            <div className="field-group">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label htmlFor="create-vault-hint" className="field-label-text">
                  Password Hint (Optional)
                </label>
                <span className="hint-char-count">
                  {trimmed.length}/{MAX_HINT_LENGTH}
                </span>
              </div>
              <input
                type="text"
                id="create-vault-hint"
                maxLength={MAX_HINT_LENGTH}
                placeholder="Leave blank to skip, or enter a private memory cue..."
                value={hint}
                disabled={isBusy}
                onChange={(e) => setHint(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canSaveWithHint) {
                    onConfirmCreate(trimmed);
                  }
                }}
                autoFocus
              />
            </div>

            {containsPassword && (
              <div className="status-callout error-callout">
                Your hint cannot contain or match your Master Password. Choose a memory cue instead.
              </div>
            )}
          </div>

          <div className="modal-foot">
            <button
              type="button"
              className="pill-cta-btn btn-secondary-terracotta"
              disabled={isBusy}
              onClick={() => onConfirmCreate(null)}
            >
              {isBusy ? 'Creating...' : 'Create Without Hint'}
            </button>
            <button
              type="button"
              className="pill-cta-btn btn-primary-terracotta"
              disabled={!canSaveWithHint}
              onClick={() => onConfirmCreate(trimmed)}
            >
              <span className="btn-label-text">{isBusy ? 'Creating...' : 'Save Hint & Create'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
