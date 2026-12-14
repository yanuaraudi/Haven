import React, { useState } from 'react';
import type { CustomField, CustomFieldType } from '../../types/vault';
import { ensureUuid } from '../../utils/itemAdapter';

interface CustomFieldModalProps {
  open: boolean;
  onClose: () => void;
  onAddField: (field: CustomField) => void;
}

export const CustomFieldModal: React.FC<CustomFieldModalProps> = ({
  open,
  onClose,
  onAddField,
}) => {
  const [label, setLabel] = useState('');
  const [fieldType, setFieldType] = useState<CustomFieldType>('text');
  const [value, setValue] = useState('');
  const [showSecret, setShowSecret] = useState(false);

  if (!open) return null;

  const handleSubmit = () => {
    if (!label.trim()) return;
    onAddField({
      id: ensureUuid(),
      label: label.trim(),
      type: fieldType,
      value,
    });
    setLabel('');
    setFieldType('text');
    setValue('');
    setShowSecret(false);
    onClose();
  };

  const renderValueInput = () => {
    if (fieldType === 'note') {
      return (
        <textarea
          id="cf-value"
          className="modal-note-input"
          rows={3}
          placeholder="Enter multi-line note..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      );
    }

    if (fieldType === 'password' || fieldType === 'totp') {
      return (
        <div className="nested-input-box">
          <input
            type={showSecret ? 'text' : 'password'}
            id="cf-value"
            className="field-mono-val"
            style={{ paddingLeft: 12 }}
            placeholder={fieldType === 'totp' ? 'Enter TOTP secret key' : 'Enter secret value'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
          />
          <button
            type="button"
            className="eye-toggle-btn"
            onClick={() => setShowSecret((v) => !v)}
          >
            <span>{showSecret ? 'Hide' : 'Show'}</span>
          </button>
        </div>
      );
    }

    if (fieldType === 'url') {
      return (
        <input
          type="url"
          id="cf-value"
          placeholder="https://example.com"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit();
          }}
        />
      );
    }

    if (fieldType === 'number') {
      return (
        <input
          type="number"
          id="cf-value"
          className="field-mono-val"
          placeholder="0"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit();
          }}
        />
      );
    }

    return (
      <input
        type="text"
        id="cf-value"
        placeholder="Enter value"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSubmit();
        }}
      />
    );
  };

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="bezel-shell modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="bezel-core modal-core">
          <div className="modal-head">
            <h3>Add Custom Field</h3>
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="modal-body">
            <div className="field-group">
              <label htmlFor="cf-label" className="field-label-text">Field Label *</label>
              <input
                type="text"
                id="cf-label"
                placeholder="e.g. TOTP Secret, API Key, PIN"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                autoFocus
              />
            </div>

            <div className="field-group">
              <label htmlFor="cf-type" className="field-label-text">Field Type</label>
              <select
                id="cf-type"
                className="select-field"
                value={fieldType}
                onChange={(e) => {
                  setFieldType(e.target.value as CustomFieldType);
                  setShowSecret(false);
                }}
              >
                <option value="text">Text (General)</option>
                <option value="password">Password / Secret (Masked)</option>
                <option value="totp">TOTP Secret (2FA)</option>
                <option value="url">Website URL</option>
                <option value="note">Multi-line Note</option>
                <option value="number">Number</option>
              </select>
              <span className="field-help">
                Encrypted file attachments are not yet supported in Havens.
              </span>
            </div>

            <div className="field-group">
              <label htmlFor="cf-value" className="field-label-text">Field Value</label>
              {renderValueInput()}
            </div>
          </div>

          <div className="modal-foot">
            <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="pill-cta-btn btn-primary-terracotta"
              disabled={!label.trim()}
              onClick={handleSubmit}
            >
              Add Field
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
