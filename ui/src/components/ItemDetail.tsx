import React, { useEffect, useState, useRef } from 'react';
import { tauriApi } from '../api/tauri';
import type {
  BackendCategory,
  BackendTag,
  ItemTypeId,
  VaultItem,
} from '../types/vault';
import { evaluatePasswordStrength } from '../utils/password';

interface ItemDetailProps {
  item: VaultItem | null;
  categories: BackendCategory[];
  tags: BackendTag[];
  isHiddenMobile: boolean;
  shakeSaveKey: number;
  getPendingDraftRef?: React.MutableRefObject<(() => VaultItem | null) | null>;
  onDirtyChange: (dirty: boolean) => void;
  onBackMobile: () => void;
  onSaveItem: (updated: VaultItem) => void;
  onToggleFavorite: (id: string) => void;
  onDuplicateItem: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onRequestDelete: (id: string) => void;
  onOpenAddCustomField: () => void;
  onCopyText: (value: string, label: string) => void;
}

export const ItemDetail: React.FC<ItemDetailProps> = ({
  item,
  categories,
  tags,
  isHiddenMobile,
  shakeSaveKey,
  getPendingDraftRef,
  onDirtyChange,
  onBackMobile,
  onSaveItem,
  onToggleFavorite,
  onDuplicateItem,
  onToggleArchive,
  onRequestDelete,
  onOpenAddCustomField,
  onCopyText,
}) => {
  const [draft, setDraft] = useState<VaultItem | null>(item);
  const [isDirty, setIsDirty] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [revealedCustomIds, setRevealedCustomIds] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [catPickerOpen, setCatPickerOpen] = useState(false);
  const [tagPickerOpen, setTagPickerOpen] = useState(false);

  const catWrapRef = useRef<HTMLDivElement>(null);
  const tagWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(item ? JSON.parse(JSON.stringify(item)) : null);
    setIsDirty(false);
    onDirtyChange(false);
    setShowPass(false);
    setRevealedCustomIds({});
    setCatPickerOpen(false);
    setTagPickerOpen(false);
  }, [item, onDirtyChange]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (catWrapRef.current && !catWrapRef.current.contains(e.target as Node)) {
        setCatPickerOpen(false);
      }
      if (tagWrapRef.current && !tagWrapRef.current.contains(e.target as Node)) {
        setTagPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!getPendingDraftRef) return;
    getPendingDraftRef.current = () => {
      if (!isDirty || !draft) return null;
      return {
        ...draft,
        title: draft.title.trim() || 'Untitled Item',
        modified_at: Math.floor(Date.now() / 1000),
      };
    };
    return () => {
      getPendingDraftRef.current = null;
    };
  }, [getPendingDraftRef, isDirty, draft]);

  const updateDraft = (patch: Partial<VaultItem>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setIsDirty(true);
    onDirtyChange(true);
  };

  const handleCopy = (key: string, value: string, label: string) => {
    if (!value) return;
    onCopyText(value, label);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1200);
  };

  const handleOpenUrl = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;
    const target = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
    tauriApi.openExternalUrl(target);
  };

  const handleSave = () => {
    if (!draft) return;
    onSaveItem({
      ...draft,
      title: draft.title.trim() || 'Untitled Item',
      modified_at: Math.floor(Date.now() / 1000),
    });
    setIsDirty(false);
    onDirtyChange(false);
  };

  const handleDiscard = () => {
    setDraft(item ? JSON.parse(JSON.stringify(item)) : null);
    setIsDirty(false);
    onDirtyChange(false);
  };

  if (!draft) {
    return (
      <div id="detail-panel" className={`panel-shell detail-shell ${isHiddenMobile ? 'panel-hidden' : ''}`}>
        <div className="detail-core">
          <div id="detail-empty" className="empty-state">
            <div className="crest-empty-icon">
              <img
                src="/logo_orange_transparent_bg.png"
                alt="Haven"
                width={48}
                height={48}
                style={{ objectFit: 'contain', opacity: 0.22, display: 'block' }}
              />
            </div>
            <h3>Nothing Selected</h3>
            <p>Select an item from your vault.</p>
          </div>
        </div>
      </div>
    );
  }

  const initial = (draft.title || '?').trim().charAt(0).toUpperCase() || '?';
  const strength = evaluatePasswordStrength(draft.password);
  const currentCategory = categories.find((c) => c.id === draft.category_id);
  const assignedTags = tags.filter((t) => draft.tag_ids.includes(t.id));
  const modifiedDate = new Date(draft.modified_at * 1000).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const showPrimaryFields = draft.type_id !== 'secure_note';

  return (
    <div id="detail-panel" className={`panel-shell detail-shell ${isHiddenMobile ? 'panel-hidden' : ''}`}>
      <div className="detail-core">
        <div className="detail-card-view">
          <button type="button" className="detail-back-btn" onClick={onBackMobile}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back to list
          </button>

          <div className="detail-card-top">
            <div className="item-title-group">
              <div className="item-crest-avatar large">
                <span className="avatar-initial">{initial}</span>
              </div>
              <div className="detail-headings">
                <input
                  type="text"
                  className="detail-title-edit"
                  value={draft.title}
                  onChange={(e) => updateDraft({ title: e.target.value })}
                />
                <div className="detail-meta-row">
                  <select
                    className="type-dropdown-pill"
                    value={draft.type_id}
                    onChange={(e) => updateDraft({ type_id: e.target.value as ItemTypeId })}
                  >
                    <option value="login">Login</option>
                    <option value="secure_note">Secure Note</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="server">Server / SSH</option>
                  </select>

                  <div className="category-picker-wrap" ref={catWrapRef}>
                    <button
                      type="button"
                      className="category-chip-btn"
                      onClick={() => setCatPickerOpen((v) => !v)}
                      title="Assign Category"
                    >
                      <span>{currentCategory ? currentCategory.name : '+ Category'}</span>
                    </button>
                    {catPickerOpen && (
                      <div className="category-picker-dropdown">
                        <button
                          type="button"
                          className={`cat-picker-item ${!draft.category_id ? 'active' : ''}`}
                          onClick={() => {
                            updateDraft({ category_id: null });
                            setCatPickerOpen(false);
                          }}
                        >
                          None
                        </button>
                        {categories.length === 0 ? (
                          <div className="cat-picker-none">No categories yet</div>
                        ) : (
                          categories.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              className={`cat-picker-item ${draft.category_id === cat.id ? 'active' : ''}`}
                              onClick={() => {
                                updateDraft({ category_id: cat.id });
                                setCatPickerOpen(false);
                              }}
                            >
                              {cat.name}
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  <span className="detail-timestamp">Updated {modifiedDate}</span>
                </div>
              </div>
            </div>

            <div className="detail-top-actions">
              <button
                type="button"
                className="action-circle-btn fav-btn"
                title={draft.favorite ? 'Remove from Favorites' : 'Add to Favorites'}
                style={{ color: draft.favorite ? '#eab308' : undefined }}
                onClick={() => onToggleFavorite(draft.id)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill={draft.favorite ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>

              <button
                type="button"
                className="action-circle-btn"
                title="Duplicate"
                onClick={() => onDuplicateItem(draft.id)}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              </button>

              <button
                type="button"
                className="action-circle-btn"
                title={draft.archived ? 'Unarchive' : 'Archive'}
                style={{ color: draft.archived ? 'var(--accent)' : undefined }}
                onClick={() => onToggleArchive(draft.id)}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="21 8 21 21 3 21 3 8" />
                  <rect x="1" y="3" width="22" height="5" />
                  <line x1="10" y1="12" x2="14" y2="12" />
                </svg>
              </button>

              <button
                type="button"
                className="pill-cta-btn btn-danger-ghost btn-sm"
                onClick={() => onRequestDelete(draft.id)}
              >
                <span className="btn-label-text">Delete</span>
              </button>
            </div>
          </div>

          <div className="tag-assignment-row">
            <span className="field-label-text" style={{ fontSize: 10 }}>TAGS</span>
            <div className="item-tags-inline">
              {assignedTags.map((t) => (
                <span key={t.id} className="item-tag-chip">
                  #{t.name}
                  <button
                    type="button"
                    className="tag-remove-btn"
                    onClick={() =>
                      updateDraft({ tag_ids: draft.tag_ids.filter((id) => id !== t.id) })
                    }
                    aria-label={`Remove tag ${t.name}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="tag-picker-wrap" ref={tagWrapRef}>
              <button
                type="button"
                className="tag-add-chip-btn"
                onClick={() => setTagPickerOpen((v) => !v)}
                title="Add Tag"
              >
                + Tag
              </button>
              {tagPickerOpen && (
                <div className="category-picker-dropdown">
                  {tags.length === 0 ? (
                    <div className="cat-picker-none">No tags created yet</div>
                  ) : (
                    tags.map((t) => {
                      const active = draft.tag_ids.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={`tag-picker-item ${active ? 'active' : ''}`}
                          onClick={() => {
                            const next = active
                              ? draft.tag_ids.filter((id) => id !== t.id)
                              : [...draft.tag_ids, t.id];
                            updateDraft({ tag_ids: next });
                          }}
                        >
                          #{t.name}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="fields-stack">
            {showPrimaryFields && (
              <div className="vault-section-group">
                <div className="vault-field-row">
                  <div className="vault-field-header">
                    <span className="vault-field-label">
                      {draft.type_id === 'credit_card' ? 'Cardholder Name' : 'Username / Email'}
                    </span>
                  </div>
                  <div className="vault-field-content">
                    <input
                      type="text"
                      className="field-input-clean"
                      placeholder={draft.type_id === 'credit_card' ? 'e.g. Alex Haven' : 'e.g. dev@domain.com'}
                      value={draft.username}
                      onChange={(e) => updateDraft({ username: e.target.value })}
                    />
                    <button
                      type="button"
                      className={`action-circle-btn copy-action-btn ${copiedKey === 'username' ? 'copy-flash' : ''}`}
                      onClick={() => handleCopy('username', draft.username, 'Username')}
                    >
                      {copiedKey === 'username' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="vault-field-row">
                  <div className="vault-field-header">
                    <span className="vault-field-label">
                      {draft.type_id === 'credit_card' ? 'PIN / CVV' : 'Password'}
                    </span>
                    <span className="pill-badge-type" style={{ color: strength.color }}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="vault-field-content">
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="field-mono-val field-input-clean"
                      placeholder="••••••••••••"
                      value={draft.password}
                      onChange={(e) => updateDraft({ password: e.target.value })}
                    />
                    <div className="action-btn-group">
                      <button
                        type="button"
                        className="action-circle-btn"
                        onClick={() => setShowPass((v) => !v)}
                      >
                        {showPass ? 'Hide' : 'Show'}
                      </button>
                      <button
                        type="button"
                        className={`action-circle-btn copy-action-btn ${copiedKey === 'password' ? 'copy-flash' : ''}`}
                        onClick={() => handleCopy('password', draft.password, 'Password')}
                      >
                        {copiedKey === 'password' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="vault-field-row">
                  <div className="vault-field-header">
                    <span className="vault-field-label">
                      {draft.type_id === 'server' ? 'Host / Endpoint' : 'Website URL'}
                    </span>
                  </div>
                  <div className="vault-field-content">
                    <input
                      type="text"
                      className="field-input-clean"
                      placeholder={draft.type_id === 'server' ? 'ssh://192.168.1.10' : 'https://example.com'}
                      value={draft.url}
                      onChange={(e) => updateDraft({ url: e.target.value })}
                    />
                    <div className="action-btn-group">
                      {draft.url.trim() && (
                        <button
                          type="button"
                          className="action-circle-btn"
                          title="Open URL"
                          onClick={() => handleOpenUrl(draft.url)}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </button>
                      )}
                      <button
                        type="button"
                        className={`action-circle-btn copy-action-btn ${copiedKey === 'url' ? 'copy-flash' : ''}`}
                        onClick={() => handleCopy('url', draft.url, 'URL')}
                      >
                        {copiedKey === 'url' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {draft.fields.length > 0 && (
              <div className="vault-section-group">
                {draft.fields.map((cf) => {
                  const isSecret = cf.type === 'password' || cf.type === 'totp';
                  const revealed = Boolean(revealedCustomIds[cf.id]);
                  const updateCustomVal = (val: string) => {
                    const nextFields = draft.fields.map((f) =>
                      f.id === cf.id ? { ...f, value: val } : f,
                    );
                    updateDraft({ fields: nextFields });
                  };

                  return (
                    <div key={cf.id} className="vault-field-row">
                      <div className="vault-field-header">
                        <span className="vault-field-label">{cf.label}</span>
                        <span className="pill-badge-type" style={{ color: 'var(--ink-faint)' }}>
                          {cf.type.toUpperCase()}
                        </span>
                      </div>
                      <div className={`vault-field-content ${cf.type === 'note' ? 'vault-field-content-note' : ''}`}>
                        {cf.type === 'note' ? (
                          <textarea
                            className="custom-note-input"
                            rows={3}
                            placeholder="Write a note..."
                            value={cf.value}
                            onChange={(e) => updateCustomVal(e.target.value)}
                          />
                        ) : (
                          <input
                            type={
                              isSecret
                                ? revealed
                                  ? 'text'
                                  : 'password'
                                : cf.type === 'url'
                                  ? 'url'
                                  : cf.type === 'number'
                                    ? 'number'
                                    : 'text'
                            }
                            placeholder={
                              cf.type === 'url'
                                ? 'https://example.com'
                                : cf.type === 'number'
                                  ? '0'
                                  : ''
                            }
                            className={`field-input-clean ${isSecret || cf.type === 'number' ? 'field-mono-val' : ''}`}
                            value={cf.value}
                            onChange={(e) => updateCustomVal(e.target.value)}
                          />
                        )}
                        <div className="action-btn-group">
                          {cf.type === 'url' && cf.value.trim() && (
                            <button
                              type="button"
                              className="action-circle-btn"
                              title="Open URL"
                              onClick={() => handleOpenUrl(cf.value)}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                              </svg>
                            </button>
                          )}
                          {isSecret && (
                            <button
                              type="button"
                              className="action-circle-btn"
                              onClick={() =>
                                setRevealedCustomIds((prev) => ({
                                  ...prev,
                                  [cf.id]: !prev[cf.id],
                                }))
                              }
                            >
                              {revealed ? 'Hide' : 'Show'}
                            </button>
                          )}
                          <button
                            type="button"
                            className={`action-circle-btn ${copiedKey === cf.id ? 'copy-flash' : ''}`}
                            onClick={() => handleCopy(cf.id, cf.value, cf.label)}
                          >
                            {copiedKey === cf.id ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            className="action-circle-btn"
                            title="Remove Custom Field"
                            onClick={() => {
                              updateDraft({
                                fields: draft.fields.filter((f) => f.id !== cf.id),
                              });
                            }}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="add-field-action-row">
              <button
                type="button"
                className="pill-cta-btn btn-secondary-terracotta btn-sm"
                onClick={onOpenAddCustomField}
              >
                <span className="btn-label-text">+ Add Custom Field</span>
              </button>
            </div>

            <div className="vault-notes-group">
              <span className="vault-field-label">Secure Notes</span>
              <textarea
                className="notes-textarea"
                placeholder="Encrypted notes, backup codes, or memo..."
                value={draft.notes}
                onChange={(e) => updateDraft({ notes: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>

      {isDirty && (
        <div
          key={shakeSaveKey}
          className={`detail-save-floating ${shakeSaveKey > 0 ? 'quake-attention' : ''}`}
        >
          <button
            type="button"
            className="pill-cta-btn btn-secondary-terracotta btn-sm"
            onClick={handleDiscard}
          >
            Discard
          </button>
          <button
            type="button"
            className="pill-cta-btn btn-primary-terracotta btn-sm"
            onClick={handleSave}
          >
            <span className="btn-label-text">Save Changes</span>
            <span className="btn-trailing-icon">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
              </svg>
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
