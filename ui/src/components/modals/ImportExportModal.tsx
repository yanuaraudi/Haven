import React, { useState } from 'react';
import type { VaultItem } from '../../types/vault';
import { formatExportData, parseImportData } from '../../utils/importExport';
import { Modal } from './Modal';

interface ImportExportModalProps {
  open: boolean;
  items: VaultItem[];
  onClose: () => void;
  onImportItems: (newItems: VaultItem[]) => void;
  onCopyText: (value: string, label: string) => void;
  onError: (msg: string) => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  open,
  items,
  onClose,
  onImportItems,
  onCopyText,
  onError,
}) => {
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [importFormat, setImportFormat] = useState<'csv' | 'bitwarden' | 'haven_json'>('csv');
  const [importContent, setImportContent] = useState('');
  const [exportFormat, setExportFormat] = useState<'csv' | 'haven_json'>('csv');

  if (!open) return null;

  const handleImport = () => {
    try {
      const parsed = parseImportData(importFormat, importContent);
      onImportItems(parsed);
      setImportContent('');
      onClose();
    } catch (err) {
      onError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleExport = () => {
    const exported = formatExportData(exportFormat, items);
    onCopyText(exported, `Exported ${exportFormat.toUpperCase()} data`);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, current: 'import' | 'export') => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const next = current === 'import' ? 'export' : 'import';
      setActiveTab(next);
      document.getElementById(`import-export-tab-${next}`)?.focus();
    }
  };

  return (
    <Modal open={open} labelledBy="import-export-modal-title" onClose={onClose}>
      <div className="modal-head">
        <h3 id="import-export-modal-title">Import &amp; Export Vault Data</h3>
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="modal-body">
        <div className="fluid-tab-bar" role="tablist" aria-label="Import or Export">
          <button
            id="import-export-tab-import"
            type="button"
            role="tab"
            aria-selected={activeTab === 'import'}
            aria-controls="import-export-panel-import"
            tabIndex={activeTab === 'import' ? 0 : -1}
            className={`fluid-tab ${activeTab === 'import' ? 'active' : ''}`}
            onClick={() => setActiveTab('import')}
            onKeyDown={(e) => handleTabKeyDown(e, 'import')}
          >
            <span>Import</span>
          </button>
          <button
            id="import-export-tab-export"
            type="button"
            role="tab"
            aria-selected={activeTab === 'export'}
            aria-controls="import-export-panel-export"
            tabIndex={activeTab === 'export' ? 0 : -1}
            className={`fluid-tab ${activeTab === 'export' ? 'active' : ''}`}
            onClick={() => setActiveTab('export')}
            onKeyDown={(e) => handleTabKeyDown(e, 'export')}
          >
            <span>Export</span>
          </button>
        </div>

        {activeTab === 'import' ? (
          <div
            id="import-export-panel-import"
            role="tabpanel"
            aria-labelledby="import-export-tab-import"
            className="auth-tab-content active"
          >
                <div className="field-group">
                  <label htmlFor="import-format-select" className="field-label-text">Format</label>
                  <select
                    id="import-format-select"
                    className="select-field"
                    value={importFormat}
                    onChange={(e) => setImportFormat(e.target.value as 'csv' | 'bitwarden' | 'haven_json')}
                  >
                    <option value="csv">Generic CSV</option>
                    <option value="bitwarden">Bitwarden JSON</option>
                    <option value="haven_json">Haven JSON</option>
                  </select>
                </div>
                <div className="field-group">
                  <label htmlFor="import-content-input" className="field-label-text">Paste File Contents</label>
                  <textarea
                    id="import-content-input"
                    className="notes-textarea"
                    placeholder="Paste exported content here..."
                    style={{ minHeight: 120 }}
                    value={importContent}
                    onChange={(e) => setImportContent(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="pill-cta-btn btn-primary-terracotta"
                  disabled={!importContent.trim()}
                  onClick={handleImport}
                >
                  Start Import
                </button>
              </div>
        ) : (
          <div
            id="import-export-panel-export"
            role="tabpanel"
            aria-labelledby="import-export-tab-export"
            className="auth-tab-content active"
          >
                <div
                  className="status-callout"
                  style={{
                    background: 'var(--danger-wash)',
                    color: 'var(--danger)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '10px 14px',
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  <span>
                    Export produces <strong>unencrypted plaintext</strong>. Keep the exported data secure.
                  </span>
                </div>
                <div className="field-group">
                  <label htmlFor="export-format-select" className="field-label-text">Format</label>
                  <select
                    id="export-format-select"
                    className="select-field"
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as 'csv' | 'haven_json')}
                  >
                    <option value="csv">Standard CSV</option>
                    <option value="haven_json">Haven JSON Backup</option>
                  </select>
                </div>
                <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={handleExport}>
                  Export &amp; Copy to Clipboard
                </button>
              </div>
            )}
          </div>

      <div className="modal-foot">
        <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
};
