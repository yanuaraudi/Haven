import React from 'react';
import type { ToastData } from '../types/vault';

interface ToastProps {
  toast: ToastData | null;
  hasAutoLock?: boolean;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, hasAutoLock = false, onDismiss }) => {
  if (!toast) return null;

  return (
    <div
      id="toast"
      className={`toast-card toast-${toast.kind} ${hasAutoLock ? 'has-autolock' : ''}`.trim()}
      role="status"
      aria-live="polite"
    >
      <div className="toast-icon-wrap">
        {toast.kind === 'success' ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : toast.kind === 'danger' ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        ) : toast.kind === 'warning' ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        )}
      </div>
      <div className="toast-content">
        <div className="toast-title">{toast.title || 'Haven Vault'}</div>
        <div className="toast-msg">{toast.message}</div>
      </div>
      <button type="button" className="toast-close-btn" onClick={onDismiss} aria-label="Close">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
};
