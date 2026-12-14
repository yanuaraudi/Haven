import React from 'react';
import type { AuditReport } from '../../types/vault';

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
  if (!open) return null;

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="bezel-shell modal-shell audit-modal-shell" onClick={(e) => e.stopPropagation()}>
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
                  background: 'rgba(189,109,45,0.12)',
                  color: 'var(--accent)',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <div>
                <h3 style={{ margin: '0 0 2px' }}>Security Health Audit</h3>
                <span className="field-help">Live local analysis of vault credentials</span>
              </div>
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
              <div className="audit-score-circle">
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
                      {issue.severity}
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
        </div>
      </div>
    </div>
  );
};
