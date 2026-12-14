import React from 'react';
import { tauriApi } from '../api/tauri';

interface TitlebarProps {
  isUnlocked: boolean;
  onToggleSidebar: () => void;
  onRequestClose: () => void;
}

export const Titlebar: React.FC<TitlebarProps> = ({
  isUnlocked,
  onToggleSidebar,
  onRequestClose,
}) => {
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('.titlebar-controls') ||
      target.closest('.sidebar-toggle-btn')
    ) {
      return;
    }
    if (e.button === 0) {
      tauriApi.startDraggingWindow();
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('.titlebar-controls') ||
      target.closest('.sidebar-toggle-btn')
    ) {
      return;
    }
    tauriApi.toggleMaximizeWindow();
  };

  return (
    <div
      id="app-titlebar"
      data-tauri-drag-region
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      <div className="titlebar-drag-zone" data-tauri-drag-region>
        {isUnlocked && (
          <button
            id="sidebar-toggle-btn"
            className="sidebar-toggle-btn"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSidebar();
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            aria-label="Toggle Sidebar"
            title="Toggle Sidebar (Ctrl+B)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
          </button>
        )}
        <div className="titlebar-brand" data-tauri-drag-region>
          <img
            src="/logo_orange_transparent_bg.png"
            alt="Haven"
            className="titlebar-logo-img"
            width={18}
            height={18}
          />
          <span className="titlebar-app-name">Haven</span>
        </div>
      </div>

      <div className="titlebar-controls">
        <button
          className="titlebar-btn titlebar-minimize"
          type="button"
          onClick={() => tauriApi.minimizeWindow()}
          aria-label="Minimize"
        >
          <svg width="10" height="2" viewBox="0 0 10 2">
            <line x1="0" y1="1" x2="10" y2="1" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        <button
          className="titlebar-btn titlebar-maximize"
          type="button"
          onClick={() => tauriApi.toggleMaximizeWindow()}
          aria-label="Maximize"
        >
          <svg width="10" height="10" viewBox="0 0 10 10">
            <rect x="1" y="1" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </button>
        <button
          className="titlebar-btn titlebar-close"
          type="button"
          onClick={onRequestClose}
          aria-label="Close"
        >
          <svg width="10" height="10" viewBox="0 0 10 10">
            <line x1="1" y1="1" x2="9" y2="9" stroke="currentColor" strokeWidth="1.5" />
            <line x1="9" y1="1" x2="1" y2="9" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </div>
    </div>
  );
};
