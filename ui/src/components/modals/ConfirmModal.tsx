import React from 'react';
import { Modal } from './Modal';

interface ConfirmModalProps {
  open: boolean;
  variant: 'danger' | 'warning';
  eyebrow: string;
  title: string;
  description: string;
  confirmLabel: string;
  busyLabel?: string;
  isBusy?: boolean;
  secondaryActionLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
  onSecondaryAction?: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  variant,
  eyebrow,
  title,
  description,
  confirmLabel,
  busyLabel = 'Saving...',
  isBusy = false,
  secondaryActionLabel,
  onCancel,
  onConfirm,
  onSecondaryAction,
}) => {
  return (
    <Modal
      open={open}
      labelledBy="confirm-modal-title"
      shellClassName="confirmation-shell"
      coreClassName="confirmation-core"
      disableClose={isBusy}
      onClose={onCancel}
    >
      <div className="confirmation-dialog-body">
        <div className={`confirmation-icon-plate ${variant === 'danger' ? 'plate-danger' : 'plate-warning'}`}>
          {variant === 'danger' ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          )}
        </div>
        <div className="confirmation-text-wrap">
          <span
            className="confirmation-eyebrow"
            style={{ color: variant === 'warning' ? 'var(--warning)' : undefined }}
          >
            {eyebrow}
          </span>
          <h3 id="confirm-modal-title" className="confirmation-title">{title}</h3>
          <p className="confirmation-copy">{description}</p>
        </div>
      </div>

      <div className="modal-foot">
        <button type="button" className="pill-cta-btn btn-secondary-terracotta" disabled={isBusy} onClick={onCancel}>
          Cancel
        </button>
        {secondaryActionLabel && onSecondaryAction && (
          <button type="button" className="pill-cta-btn btn-danger-ghost" disabled={isBusy} onClick={onSecondaryAction}>
            {secondaryActionLabel}
          </button>
        )}
        <button
          type="button"
          className={`pill-cta-btn ${
            variant === 'danger' ? 'btn-danger-ghost confirmation-delete-btn' : 'btn-primary-terracotta'
          }`}
          disabled={isBusy}
          onClick={onConfirm}
        >
          {isBusy ? busyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
