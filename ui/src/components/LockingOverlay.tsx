import React from 'react';

interface LockingOverlayProps {
  visible: boolean;
}

export const LockingOverlay: React.FC<LockingOverlayProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div
      id="locking-overlay"
      className="locking-splash-overlay"
      role="status"
      aria-live="assertive"
      aria-busy="true"
    >
      <div className="locking-splash-card">
        <div className="locking-splash-icon-wrap">
          <svg className="locking-splash-icon" width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path className="locking-splash-shackle" d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <div className="locking-splash-title">Zeroizing Memory &amp; Locking</div>
        <div className="locking-splash-sub">Wiping decrypted cryptographic keys from RAM...</div>
      </div>
    </div>
  );
};
