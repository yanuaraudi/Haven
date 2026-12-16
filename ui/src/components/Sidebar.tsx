import React from 'react';
import type { BackendCategory, BackendTag, FilterType, VaultItem } from '../types/vault';

interface SidebarProps {
  vaultName: string;
  items: VaultItem[];
  categories: BackendCategory[];
  tags: BackendTag[];
  activeFilter: FilterType;
  auditScore: number;
  isDirty: boolean;
  isSaving: boolean;
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onSelectFilter: (filter: FilterType) => void;
  onCloseMobile: () => void;
  onOpenCategoryTagModal: () => void;
  onOpenSecurityAudit: () => void;
  onOpenGenerator: () => void;
  onOpenSettings: () => void;
  onSaveVault: () => void;
  onLockVault: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  vaultName,
  items,
  categories,
  tags,
  activeFilter,
  auditScore,
  isDirty,
  isSaving,
  isCollapsed,
  isMobileOpen,
  onSelectFilter,
  onCloseMobile,
  onOpenCategoryTagModal,
  onOpenSecurityAudit,
  onOpenGenerator,
  onOpenSettings,
  onSaveVault,
  onLockVault,
}) => {
  const nonArchived = items.filter((i) => !i.archived);
  const counts = {
    all: nonArchived.length,
    logins: nonArchived.filter((i) => i.type_id === 'login').length,
    notes: nonArchived.filter((i) => i.type_id === 'secure_note').length,
    cards: nonArchived.filter((i) => i.type_id === 'credit_card').length,
    servers: nonArchived.filter((i) => i.type_id === 'server').length,
    favorites: nonArchived.filter((i) => i.favorite).length,
    archived: items.filter((i) => i.archived).length,
  };

  return (
    <aside
      id="app-sidebar"
      className={`app-sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'sidebar-open' : ''}`}
    >
      <button
        type="button"
        className="sidebar-close-btn"
        onClick={onCloseMobile}
        aria-label="Close sidebar"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div className="sidebar-top-brand">
        <div className="brand-crest-small">
          <img
            src="/logo_white_orange_bg.png"
            alt="Haven"
            width={30}
            height={30}
            style={{ objectFit: 'cover', borderRadius: 8, display: 'block' }}
          />
        </div>
        <div className="brand-titles">
          <span className="brand-main-title">{vaultName || 'HAVEN'}</span>
          <span className="brand-badge-text">Local vault</span>
        </div>
      </div>

      <div className="sidebar-scroll-area">
        <div className="nav-group">
          <span className="group-eyebrow">VAULT CONTENTS</span>
          <nav className="nav-menu">
            <button
              type="button"
              className={`nav-pill ${activeFilter === 'all' ? 'active' : ''}`}
              aria-current={activeFilter === 'all' ? 'page' : undefined}
              onClick={() => onSelectFilter('all')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              </svg>
              <span className="nav-pill-title">All Items</span>
              <span className="pill-badge">{counts.all}</span>
            </button>

            <button
              type="button"
              className={`nav-pill ${activeFilter === 'logins' ? 'active' : ''}`}
              aria-current={activeFilter === 'logins' ? 'page' : undefined}
              onClick={() => onSelectFilter('logins')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.778-7.778zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
              </svg>
              <span className="nav-pill-title">Logins</span>
              <span className="pill-badge">{counts.logins}</span>
            </button>

            <button
              type="button"
              className={`nav-pill ${activeFilter === 'notes' ? 'active' : ''}`}
              aria-current={activeFilter === 'notes' ? 'page' : undefined}
              onClick={() => onSelectFilter('notes')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span className="nav-pill-title">Secure Notes</span>
              <span className="pill-badge">{counts.notes}</span>
            </button>

            <button
              type="button"
              className={`nav-pill ${activeFilter === 'cards' ? 'active' : ''}`}
              aria-current={activeFilter === 'cards' ? 'page' : undefined}
              onClick={() => onSelectFilter('cards')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
              <span className="nav-pill-title">Credit Cards</span>
              <span className="pill-badge">{counts.cards}</span>
            </button>

            <button
              type="button"
              className={`nav-pill ${activeFilter === 'servers' ? 'active' : ''}`}
              aria-current={activeFilter === 'servers' ? 'page' : undefined}
              onClick={() => onSelectFilter('servers')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                <line x1="6" y1="6" x2="6.01" y2="6" />
                <line x1="6" y1="18" x2="6.01" y2="18" />
              </svg>
              <span className="nav-pill-title">Servers &amp; SSH</span>
              <span className="pill-badge">{counts.servers}</span>
            </button>

            <button
              type="button"
              className={`nav-pill ${activeFilter === 'favorites' ? 'active' : ''}`}
              aria-current={activeFilter === 'favorites' ? 'page' : undefined}
              onClick={() => onSelectFilter('favorites')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span className="nav-pill-title">Favorites</span>
              <span className="pill-badge">{counts.favorites}</span>
            </button>

            <button
              type="button"
              className={`nav-pill ${activeFilter === 'archived' ? 'active' : ''}`}
              aria-current={activeFilter === 'archived' ? 'page' : undefined}
              onClick={() => onSelectFilter('archived')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="21 8 21 21 3 21 3 8" />
                <rect x="1" y="3" width="22" height="5" />
              </svg>
              <span className="nav-pill-title">Archive</span>
              <span className="pill-badge">{counts.archived}</span>
            </button>
          </nav>
        </div>

        <div className="nav-group">
          <div className="group-eyebrow-row">
            <span className="group-eyebrow">CATEGORIES &amp; TAGS</span>
            <button
              type="button"
              className="small-add-icon-btn"
              onClick={onOpenCategoryTagModal}
              title="Manage Categories & Tags"
              aria-label="Manage Categories & Tags"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
          <div className="sidebar-category-chips">
            {categories.map((cat) => {
              const count = nonArchived.filter((i) => i.category_id === cat.id).length;
              const filterKey: FilterType = `category:${cat.id}`;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`cat-pill ${activeFilter === filterKey ? 'active' : ''}`}
                  aria-current={activeFilter === filterKey ? 'page' : undefined}
                  onClick={() => onSelectFilter(filterKey)}
                >
                  <span>{cat.name}</span>
                  <span className="pill-badge">{count}</span>
                </button>
              );
            })}
          </div>
          <div className="sidebar-tags-cloud">
            {tags.map((tag) => {
              const filterKey: FilterType = `tag:${tag.id}`;
              return (
                <button
                  key={tag.id}
                  type="button"
                  className={`tag-cloud-chip ${activeFilter === filterKey ? 'active' : ''}`}
                  aria-current={activeFilter === filterKey ? 'page' : undefined}
                  onClick={() => onSelectFilter(filterKey)}
                >
                  #{tag.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="nav-group">
          <span className="group-eyebrow">TOOLS &amp; SECURITY</span>
          <nav className="nav-menu">
            <button type="button" className="nav-pill" onClick={onOpenSecurityAudit}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span className="nav-pill-title">Security Audit</span>
              <span className="pill-badge">{items.length > 0 ? `${auditScore}%` : '—'}</span>
            </button>

            <button type="button" className="nav-pill" onClick={onOpenGenerator}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="16 3 21 3 21 8" />
                <line x1="4" y1="20" x2="21" y2="3" />
                <polyline points="21 16 21 21 16 21" />
                <line x1="15" y1="15" x2="21" y2="21" />
              </svg>
              <span className="nav-pill-title">Password Generator</span>
            </button>

            <button type="button" className="nav-pill" onClick={onOpenSettings}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              <span className="nav-pill-title">Settings</span>
            </button>
          </nav>
        </div>
      </div>

      <div className="sidebar-foot">
        {isDirty || isSaving ? (
          <button
            type="button"
            className="pill-cta-btn btn-secondary-terracotta"
            disabled={isSaving}
            onClick={onSaveVault}
          >
            <span className="btn-label-text">
              {isSaving ? 'Saving...' : 'Save Changes *'}
            </span>
            <span className="btn-trailing-icon icon-muted">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
              </svg>
            </span>
          </button>
        ) : (
          <div className="sidebar-saved-status" aria-live="polite">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Saved</span>
          </div>
        )}

        <button
          type="button"
          className="pill-cta-btn btn-lock-terracotta"
          onClick={onLockVault}
          title="Lock Vault (Ctrl+L)"
        >
          <span className="lock-icon-wrap">
            <svg className="lock-vault-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path className="lock-shackle" d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          <span className="btn-label-text">Lock Vault</span>
          <span className="lock-hotkey-badge">Ctrl+L</span>
        </button>
      </div>
    </aside>
  );
};
