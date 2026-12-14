import React, { useState } from 'react';
import type { ItemTypeId, VaultItem } from '../../types/vault';
import { ensureUuid } from '../../utils/itemAdapter';

interface AddItemModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: VaultItem) => void;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({ open, onClose, onAdd }) => {
  const [typeId, setTypeId] = useState<ItemTypeId>('login');
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [showPass, setShowPass] = useState(false);

  if (!open) return null;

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

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="bezel-shell modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="bezel-core modal-core">
          <div className="modal-head">
            <h3>Add New Item</h3>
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
                  <label htmlFor="add-username" className="field-label-text">
                    {typeId === 'credit_card' ? 'Cardholder Name' : 'Username / Email'}
                  </label>
                  <input
                    type="text"
                    id="add-username"
                    placeholder={typeId === 'credit_card' ? 'e.g. Alex Haven' : 'e.g. dev@domain.com'}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="add-password" className="field-label-text">
                    {typeId === 'credit_card' ? 'PIN / CVV' : 'Password'}
                  </label>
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
                      onClick={() => setShowPass((v) => !v)}
                    >
                      <span>{showPass ? 'Hide' : 'Show'}</span>
                    </button>
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor="add-url" className="field-label-text">
                    {typeId === 'server' ? 'Host / Endpoint' : 'Website URL'}
                  </label>
                  <input
                    type="text"
                    id="add-url"
                    placeholder={typeId === 'server' ? 'ssh://192.168.1.10' : 'https://example.com'}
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
        </div>
      </div>
    </div>
  );
};
