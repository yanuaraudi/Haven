import React, { useState } from 'react';
import type { BackendCategory, BackendTag } from '../../types/vault';

interface CategoryTagModalProps {
  open: boolean;
  categories: BackendCategory[];
  tags: BackendTag[];
  onClose: () => void;
  onAddCategory: (name: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddTag: (name: string) => void;
  onDeleteTag: (id: string) => void;
}

export const CategoryTagModal: React.FC<CategoryTagModalProps> = ({
  open,
  categories,
  tags,
  onClose,
  onAddCategory,
  onDeleteCategory,
  onAddTag,
  onDeleteTag,
}) => {
  const [newCategory, setNewCategory] = useState('');
  const [newTag, setNewTag] = useState('');

  if (!open) return null;

  const handleAddCat = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setNewCategory('');
  };

  const handleAddTag = () => {
    const trimmed = newTag.trim();
    if (!trimmed) return;
    onAddTag(trimmed);
    setNewTag('');
  };

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="bezel-shell modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="bezel-core modal-core">
          <div className="modal-head">
            <h3>Categories &amp; Tags</h3>
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="modal-body">
            <div className="field-group">
              <label htmlFor="new-category-input" className="field-label-text">Add New Category</label>
              <div className="nested-input-box" style={{ gap: 8 }}>
                <input
                  type="text"
                  id="new-category-input"
                  placeholder="e.g. Work, Personal, Finance"
                  style={{ paddingLeft: 14, paddingRight: 14 }}
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddCat();
                  }}
                />
                <button
                  type="button"
                  className="pill-cta-btn btn-primary-terracotta btn-sm"
                  style={{ position: 'static', flexShrink: 0 }}
                  onClick={handleAddCat}
                >
                  Add
                </button>
              </div>
            </div>

            <div className="manage-chips-list">
              {categories.length === 0 ? (
                <span className="field-help">No categories yet.</span>
              ) : (
                categories.map((c) => (
                  <span key={c.id} className="manage-chip-item">
                    {c.name}
                    <button
                      type="button"
                      className="manage-chip-del"
                      onClick={() => onDeleteCategory(c.id)}
                      aria-label={`Delete category ${c.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))
              )}
            </div>

            <div className="field-group" style={{ marginTop: 12 }}>
              <label htmlFor="new-tag-input" className="field-label-text">Add New Tag</label>
              <div className="nested-input-box" style={{ gap: 8 }}>
                <input
                  type="text"
                  id="new-tag-input"
                  placeholder="e.g. sso, priority, shared"
                  style={{ paddingLeft: 14, paddingRight: 14 }}
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddTag();
                  }}
                />
                <button
                  type="button"
                  className="pill-cta-btn btn-primary-terracotta btn-sm"
                  style={{ position: 'static', flexShrink: 0 }}
                  onClick={handleAddTag}
                >
                  Add
                </button>
              </div>
            </div>

            <div className="manage-chips-list">
              {tags.length === 0 ? (
                <span className="field-help">No tags yet.</span>
              ) : (
                tags.map((t) => (
                  <span key={t.id} className="manage-chip-item">
                    #{t.name}
                    <button
                      type="button"
                      className="manage-chip-del"
                      onClick={() => onDeleteTag(t.id)}
                      aria-label={`Delete tag ${t.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="modal-foot">
            <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
