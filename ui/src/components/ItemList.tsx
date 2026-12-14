import React from 'react';
import type { ItemTypeId, VaultItem } from '../types/vault';

interface ItemListProps {
  items: VaultItem[];
  selectedItemId: string | null;
  showUsername: boolean;
  isHiddenMobile: boolean;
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
  onSelectItem,
  onToggleFavorite,
}) => {
  return (
    <div id="list-panel" className={`panel-shell items-list-shell ${isHiddenMobile ? 'panel-hidden' : ''}`}>
      <div className="items-list-core">
        <div className="cards-stack">
          {items.length === 0 ? (
            <div className="empty-list-notice">
              No items match this view.
              <br />
              Click <strong>Add Item</strong> to create one.
            </div>
          ) : (
            items.map((item, idx) => {
              const initial = (item.title || '?').trim().charAt(0).toUpperCase() || '?';
              const isSelected = item.id === selectedItemId;

              return (
                <div
                  key={item.id}
                  className={`item-card ${isSelected ? 'selected' : ''}`}
                  style={{ '--item-index': Math.min(idx, 12) } as React.CSSProperties}
                  onClick={() => onSelectItem(item.id)}
                >
                  <div className="item-card-row">
                    <div className="item-crest-avatar">
                      <span className="avatar-initial">{initial}</span>
                    </div>
                    <div className="item-card-body">
                      <div className="item-card-header">
                        <div className="item-card-title">{item.title || 'Untitled Item'}</div>
                        <div className="item-card-meta">
                          <span className={`item-type-badge type-${item.type_id}`}>
                            {TYPE_LABELS[item.type_id] || 'Item'}
                          </span>
                          <button
                            type="button"
                            className={`item-card-fav-btn ${item.favorite ? 'fav-active' : ''}`}
                            title={item.favorite ? 'Unfavorite' : 'Favorite'}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(item.id);
                            }}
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
                      </div>
                      {showUsername && (
                        <div className="item-card-sub">
                          {item.username || item.url || (item.type_id === 'secure_note' ? 'Secure Note' : 'No username')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
