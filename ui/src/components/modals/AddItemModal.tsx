import React, { useState } from 'react';
import type { ItemTypeId, VaultItem } from '../../types/vault';
import { ensureUuid } from '../../utils/itemAdapter';
import { Modal } from './Modal';
import { EyeIcon } from '../ActionIcons';

interface AddItemModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: VaultItem) => void;
  onRequestGenerate?: (onApply: (pw: string) => void) => void;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({
  open,
  onClose,
  onAdd,
  onRequestGenerate,
}) => {
  const [typeId, setTypeId] = useState<ItemTypeId>('login');
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [showPass, setShowPass] = useState(false);

  const resetForm = () => {
    setTypeId('login');
    setTitle('');
    setUsername('');
    setPassword('');
    setUrl('');
    setNotes('');
    setShowPass(false);
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    const now = Math.floor(Date.now() / 1000);
    onAdd({
      id: ensureUuid(),
      title: title.trim(),
      type_id: typeId,
      username: typeId === 'secure_note' ? '' : username.trim(),
      password: typeId === 'secure_note' ? '' : password,
      url: typeId === 'secure_note' ? '' : url.trim(),
      notes,
      favorite: false,
      archived: false,
      category_id: null,
      tag_ids: [],
      fields: [],
      created_at: now,
      modified_at: now,
    });
    resetForm();
    onClose();
  };

  const usernameLabel =
    typeId === 'credit_card'
      ? 'Cardholder Name'
      : typeId === 'server'
        ? 'SSH User / Account'
        : 'Username / Email';

  const usernamePlaceholder =
    typeId === 'credit_card'
      ? 'e.g. Alex Haven'
      : typeId === 'server'
        ? 'e.g. ubuntu, root'
        : 'e.g. dev@domain.com';

  const passwordLabel =
    typeId === 'credit_card'
      ? 'PIN / CVV'
      : typeId === 'server'
        ? 'Passphrase / Password'
        : 'Password';

  const urlLabel =
    typeId === 'server'
      ? 'Host / Endpoint'
      : typeId === 'credit_card'
        ? 'Issuer / Portal URL'
        : 'Website URL';

  const urlPlaceholder =
    typeId === 'server'
      ? 'ssh://192.168.1.10'
      : 'https://example.com';

  return (
    <Modal open={open} labelledBy="add-item-modal-title" onClose={onClose}>
      <div className="modal-head">
        <h3 id="add-item-modal-title">Add New Item</h3>
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="modal-body">
        <div className="field-group">
          <label htmlFor="add-type" className="field-label-text">Item Type</label>
          <select
            id="add-type"
            className="select-field"
            value={typeId}
            onChange={(e) => setTypeId(e.target.value as ItemTypeId)}
          >
            <option value="login">Login (Username, Password, URL)</option>
            <option value="secure_note">Secure Note</option>
            <option value="credit_card">Credit Card</option>
            <option value="server">Server / SSH</option>
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="add-title" className="field-label-text">Account Title *</label>
          <input
            type="text"
            id="add-title"
            placeholder="e.g. Google Workspace, AWS, Work VPN"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>

        {typeId !== 'secure_note' && (
          <>
            <div className="field-group">
              <label htmlFor="add-username" className="field-label-text">{usernameLabel}</label>
              <input
                type="text"
                id="add-username"
                placeholder={usernamePlaceholder}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="field-group">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label htmlFor="add-password" className="field-label-text">{passwordLabel}</label>
                {onRequestGenerate && (
                  <button
                    type="button"
                    className="vault-hint-prompt-btn"
                    style={{ fontSize: 12 }}
                    onClick={() => onRequestGenerate((pw) => setPassword(pw))}
                  >
                    Generate
                  </button>
                )}
              </div>
              <div className="nested-input-box">
                <input
                  type={showPass ? 'text' : 'password'}
                  id="add-password"
                  placeholder="Enter a password"
                  style={{ paddingLeft: 12 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="eye-toggle-btn"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  aria-pressed={showPass}
                  title={showPass ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPass((v) => !v)}
                >
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="add-url" className="field-label-text">{urlLabel}</label>
              <input
                type="text"
                id="add-url"
                placeholder={urlPlaceholder}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="field-group">
          <label htmlFor="add-notes" className="field-label-text">Notes (Optional)</label>
          <textarea
            id="add-notes"
            className="notes-textarea"
            placeholder="Additional notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      <div className="modal-foot">
        <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="pill-cta-btn btn-primary-terracotta"
          disabled={!title.trim()}
          onClick={handleSubmit}
        >
          Save Entry
        </button>
      </div>
    </Modal>
  );
};
