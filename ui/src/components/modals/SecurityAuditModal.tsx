import React from 'react';
import type { AuditReport } from '../../types/vault';
import { Modal } from './Modal';

interface SecurityAuditModalProps {
  open: boolean;
  report: AuditReport;
  onClose: () => void;
  onSelectIssueItem: (itemId: string) => void;
}

export const SecurityAuditModal: React.FC<SecurityAuditModalProps> = ({
  open,
  report,
  onClose,
  onSelectIssueItem,
}) => {
  return (
    <Modal
      open={open}
      labelledBy="audit-modal-title"
      shellClassName="audit-modal-shell"
      onClose={onClose}
    >
      <div className="modal-head">
        <div>
          <h3 id="audit-modal-title" style={{ margin: '0 0 2px' }}>Security Health Audit</h3>
          <span className="field-help">Local analysis of vault credentials</span>
        </div>
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="modal-body">
        <div className="audit-score-card">
          <div className="audit-score-metric">
            <span className="score-number">{report.score}%</span>
            <span className="score-label">Health</span>
          </div>
          <div className="audit-score-summary">
            <h4>{report.title}</h4>
            <p>{report.description}</p>
          </div>
        </div>

        <div className="audit-issues-scroll">
          {report.issues.length === 0 ? (
            <div className="empty-list-notice" style={{ padding: '20px 12px' }}>
              All checked credentials look strong and unique.
            </div>
          ) : (
            report.issues.map((issue, idx) => (
              <button
                key={`${issue.itemId}-${idx}`}
                type="button"
                className="audit-issue-card"
                style={{ textAlign: 'left', width: '100%' }}
                onClick={() => {
                  onSelectIssueItem(issue.itemId);
                  onClose();
                }}
              >
                <div>
                  <div className="audit-issue-title">{issue.title}</div>
                  <div className="audit-issue-reason">{issue.reason}</div>
                </div>
                <span className={`audit-issue-badge ${issue.severity === 'danger' ? 'badge-danger' : 'badge-warning'}`}>
                  {issue.severity === 'danger' ? 'Critical' : 'Warning'}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="modal-foot">
        <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
};
