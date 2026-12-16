import React, { useEffect, useRef } from 'react';

interface ModalProps {
  open: boolean;
  labelledBy: string;
  shellClassName?: string;
  coreClassName?: string;
  disableClose?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export const Modal: React.FC<ModalProps> = ({
  open,
  labelledBy,
  shellClassName = '',
  coreClassName = '',
  disableClose = false,
  onClose,
  children,
}) => {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const focusTimer = window.setTimeout(() => {
      const shell = shellRef.current;
      if (!shell) return;
      const autoFocusTarget = shell.querySelector<HTMLElement>('[autofocus]');
      if (autoFocusTarget) {
        autoFocusTarget.focus();
        return;
      }
      const firstFocusable = shell.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      firstFocusable?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!disableClose) {
          e.stopPropagation();
          onClose();
        }
        return;
      }
      if (e.key !== 'Tab' || !shellRef.current) return;

      const focusables = Array.from(
        shellRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !shellRef.current.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !shellRef.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      previousFocusRef.current?.focus();
    };
  }, [open, disableClose, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay active"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onClick={() => {
        if (!disableClose) onClose();
      }}
    >
      <div
        ref={shellRef}
        className={`bezel-shell modal-shell ${shellClassName}`.trim()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`bezel-core modal-core ${coreClassName}`.trim()}>
          {children}
        </div>
      </div>
    </div>
  );
};
