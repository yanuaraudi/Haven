import React, { useEffect } from 'react';
import type { ItemTypeId, VaultItem } from '../types/vault';
import { ItemTypeIcon } from './ItemTypeIcon';

interface ItemListProps {
  items: VaultItem[];
  selectedItemId: string | null;
  showUsername: boolean;
  isHiddenMobile: boolean;
  dirtyItemId: string | null;
  emptyKind: 'vault' | 'search' | 'filter';
  isFilteredView: boolean;
  onAddItem: () => void;
  onClearSearch: () => void;
  onSearchAllItems: () => void;
  onSelectItem: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

const TYPE_LABELS: Record<ItemTypeId, string> = {
  login: 'Login',
  secure_note: 'Note',
  credit_card: 'Card',
  server: 'Server',
};

export const ItemList: React.FC<ItemListProps> = ({
  items,
  selectedItemId,
  showUsername,
  isHiddenMobile,
  dirtyItemId,
  emptyKind,
  isFilteredView,
  onAddItem,
  onClearSearch,
  onSearchAllItems,
  onSelectItem,
  onToggleFavorite,
}) => {
  useEffect(() => {
    if (!selectedItemId) return;
    const el = document.querySelector<HTMLElement>(`[data-item-id="${selectedItemId}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedItemId]);

  return (
    <div id="list-panel" className={`panel-shell items-list-shell ${isHiddenMobile ? 'panel-hidden' : ''}`}>
      <div className="items-list-core">
        {items.length === 0 ? (
          <div className="empty-list-notice">
            {emptyKind === 'vault' && (
              <>
                <strong className="empty-list-title">Your vault is empty</strong>
                <span>Add your first login, note, or card. Everything is encrypted on this device.</span>
                <button type="button" className="pill-cta-btn btn-primary-terracotta btn-sm" onClick={onAddItem}>
                  Add your first item
                </button>
              </>
            )}
            {emptyKind === 'search' && (
              <>
                <strong className="empty-list-title">No matches</strong>
                <span>Nothing in this view matches your search.</span>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  {isFilteredView && (
                    <button type="button" className="pill-cta-btn btn-primary-terracotta btn-sm" onClick={onSearchAllItems}>
                      Search in All Items
                    </button>
                  )}
                  <button type="button" className="pill-cta-btn btn-secondary-terracotta btn-sm" onClick={onClearSearch}>
                    Clear search
                  </button>
                </div>
              </>
            )}
            {emptyKind === 'filter' && (
              <>
                <strong className="empty-list-title">Nothing here yet</strong>
                <span>No items in this view. Choose another section or add a new item.</span>
              </>
            )}
          </div>
        ) : (
          <ul className="cards-stack" aria-label="Vault items" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {items.map((item, idx) => {
              const isSelected = item.id === selectedItemId;
              const titleText = item.title || 'Untitled Item';

              return (
                <li
                  key={item.id}
                  data-item-id={item.id}
                  className={`item-card ${isSelected ? 'selected' : ''}`}
                  style={{ '--item-index': Math.min(idx, 12) } as React.CSSProperties}
                >
                  <div className="item-card-row">
                    <button
                      type="button"
                      className="item-card-select-btn"
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => onSelectItem(item.id)}
                    >
                      <div className={`item-crest-avatar type-${item.type_id}`} aria-hidden="true">
                        <ItemTypeIcon typeId={item.type_id} size={15} />
                      </div>
                      <div className="item-card-body">
                        <div className="item-card-header">
                          <div className="item-card-title">{titleText}</div>
                          <div className="item-card-meta">
                            {dirtyItemId === item.id && (
                              <span className="item-dirty-dot" title="Unsaved changes" aria-label="Unsaved changes" />
                            )}
                            <span className={`item-type-badge type-${item.type_id}`}>
                              {TYPE_LABELS[item.type_id] || 'Item'}
                            </span>
                          </div>
                        </div>
                        {showUsername && (
                          <div className="item-card-sub">
                            {item.username || item.url || (item.type_id === 'secure_note' ? 'Secure Note' : 'No username')}
                          </div>
                        )}
                      </div>
                    </button>
                    <button
                      type="button"
                      className={`item-card-fav-btn ${item.favorite ? 'fav-active' : ''}`}
                      aria-label={item.favorite ? `Remove ${titleText} from favorites` : `Add ${titleText} to favorites`}
                      aria-pressed={item.favorite}
                      title={item.favorite ? 'Unfavorite' : 'Favorite'}
                      onClick={() => onToggleFavorite(item.id)}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill={item.favorite ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
