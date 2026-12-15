import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { tauriApi } from './api/tauri';
import { AuthScreen } from './components/AuthScreen';
import { ItemDetail } from './components/ItemDetail';
import { ItemList } from './components/ItemList';
import { LockingOverlay } from './components/LockingOverlay';
import { Sidebar } from './components/Sidebar';
import { Titlebar } from './components/Titlebar';
import { Toast } from './components/Toast';
import { AddItemModal } from './components/modals/AddItemModal';
import { CategoryTagModal } from './components/modals/CategoryTagModal';
import { ConfirmModal } from './components/modals/ConfirmModal';
import { CustomFieldModal } from './components/modals/CustomFieldModal';
import { GeneratorModal } from './components/modals/GeneratorModal';
import { SecurityAuditModal } from './components/modals/SecurityAuditModal';
import { SettingsModal } from './components/modals/SettingsModal';
import type {
  AppPreferences,
  BackendCategory,
  BackendTag,
  CustomField,
  FilterType,
  RecentVault,
  SortOption,
  ToastData,
  ToastKind,
  VaultItem,
} from './types/vault';
import { runSecurityAudit } from './utils/audit';
import { denormalizeItem, ensureUuid, normalizeItem } from './utils/itemAdapter';

const PREFS_STORAGE_KEY = 'haven-preferences';
const RECENT_VAULTS_KEY = 'haven-recent-vaults';

const DEFAULT_PREFS: AppPreferences = {
  theme: 'light',
  autoLockMinutes: 5,
  clipboardClearSeconds: 30,
  lockOnBlur: false,
  showUsernameInList: true,
};

function loadPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    }
    const legacyTheme = localStorage.getItem('haven-theme');
    if (legacyTheme === 'dark' || legacyTheme === 'light') {
      return { ...DEFAULT_PREFS, theme: legacyTheme };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PREFS;
}

function loadRecentVaults(): RecentVault[] {
  try {
    const raw = localStorage.getItem(RECENT_VAULTS_KEY);
    return raw ? (JSON.parse(raw) as RecentVault[]) : [];
  } catch {
    return [];
  }
}

const FILTER_HEADINGS: Record<string, { heading: string; subheading: string }> = {
  all: { heading: 'All Items', subheading: 'Your vault' },
  logins: { heading: 'Logins', subheading: 'Accounts & credentials' },
  notes: { heading: 'Secure Notes', subheading: 'Encrypted memos' },
  cards: { heading: 'Credit Cards', subheading: 'Payment details' },
  servers: { heading: 'Servers & SSH', subheading: 'Infrastructure keys' },
  favorites: { heading: 'Favorites', subheading: 'Starred items' },
  archived: { heading: 'Archive', subheading: 'Archived items' },
};

export const App: React.FC = () => {
  const [prefs, setPrefs] = useState<AppPreferences>(loadPreferences);
  const [recentVaults, setRecentVaults] = useState<RecentVault[]>(loadRecentVaults);

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [vaultName, setVaultName] = useState('Haven');
  const [items, setItems] = useState<VaultItem[]>([]);
  const [categories, setCategories] = useState<BackendCategory[]>([]);
  const [tags, setTags] = useState<BackendTag[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [isItemDirty, setIsItemDirty] = useState(false);
  const [shakeSaveKey, setShakeSaveKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isLocking, setIsLocking] = useState(false);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('title_asc');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [listWidth, setListWidth] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('haven-list-width'));
      if (Number.isFinite(saved) && saved >= 210 && saved <= 560) return saved;
    } catch {
      // ignore
    }
    return 300;
  });
  const [isResizingList, setIsResizingList] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Modals
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [customFieldOpen, setCustomFieldOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [categoryTagOpen, setCategoryTagOpen] = useState(false);
  const [generatorOpen, setGeneratorOpen] = useState(false);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [unsavedAction, setUnsavedAction] = useState<'lock' | 'close' | null>(null);
  const [autoLockCountdown, setAutoLockCountdown] = useState<number | null>(null);

  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const clipboardTimerRef = useRef<number | null>(null);
  const inactivityTimerRef = useRef<number | null>(null);
  const layoutRef = useRef<HTMLDivElement | null>(null);
  const getPendingDraftRef = useRef<(() => VaultItem | null) | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((message: string, kind: ToastKind = 'info', title?: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, kind, title });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  // Apply theme
  useEffect(() => {
    const resolveTheme = () => {
      if (prefs.theme === 'system') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      return prefs.theme;
    };
    document.documentElement.dataset.theme = resolveTheme();
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  const updatePrefs = useCallback((patch: Partial<AppPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = useCallback(() => {
    const currentEffective = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const nextTheme = currentEffective === 'dark' ? 'light' : 'dark';
    updatePrefs({ theme: nextTheme });
    showToast(`${nextTheme === 'dark' ? 'Dark' : 'Light'} theme enabled.`, 'info');
  }, [updatePrefs, showToast]);

  const recordRecentVault = useCallback((path: string, label: 'Opened' | 'Created') => {
    setRecentVaults((prev) => {
      const next = [{ path, label, timestamp: Date.now() }, ...prev.filter((v) => v.path !== path)].slice(0, 4);
      try {
        localStorage.setItem(RECENT_VAULTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const removeRecentVault = useCallback(
    (path: string) => {
      setRecentVaults((prev) => {
        const next = prev.filter((v) => v.path !== path);
        try {
          localStorage.setItem(RECENT_VAULTS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      showToast('Removed from recent vaults list.', 'info');
    },
    [showToast],
  );

  const clearRecentVaults = useCallback(() => {
    setRecentVaults([]);
    try {
      localStorage.removeItem(RECENT_VAULTS_KEY);
    } catch {
      // ignore
    }
    showToast('Recent vaults history cleared.', 'info');
  }, [showToast]);

  const persistVault = useCallback(
    async (
      nextItems: VaultItem[],
      nextCategories: BackendCategory[],
      nextTags: BackendTag[],
      nextVaultName: string,
      silent = false,
    ) => {
      setIsSaving(true);
      try {
        await tauriApi.saveVault(
          nextItems.map(denormalizeItem),
          nextCategories,
          nextTags,
          nextVaultName,
        );
        setIsDirty(false);
        if (!silent) showToast('Vault encrypted and saved.', 'success');
      } catch (err) {
        showToast(`Failed to save vault: ${err}`, 'danger');
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [showToast],
  );

  const handleUnlockVault = async (path: string, password: string) => {
    const payload = await tauriApi.unlockVault(path, password);
    const normalized = (payload.items || []).map(normalizeItem);
    setVaultName(payload.vault_name || 'Haven');
    setItems(normalized);
    setCategories(payload.categories || []);
    setTags(payload.tags || []);
    setSelectedItemId(normalized[0]?.id ?? null);
    setActiveFilter('all');
    setSearchQuery('');
    setIsDirty(false);
    setIsUnlocked(true);
    recordRecentVault(path, 'Opened');
    showToast(`Unlocked "${payload.vault_name || 'Haven Vault'}"`, 'success');
  };

  const handleCreateVault = async (
    path: string,
    password: string,
    newVaultName: string,
    hint: string | null,
  ) => {
    const payload = await tauriApi.createVault(path, password, newVaultName, hint);
    setVaultName(payload.vault_name || newVaultName);
    setItems([]);
    setCategories(payload.categories || []);
    setTags(payload.tags || []);
    setSelectedItemId(null);
    setActiveFilter('all');
    setSearchQuery('');
    setIsDirty(false);
    setIsUnlocked(true);
    recordRecentVault(path, 'Created');
    showToast(`Created vault "${payload.vault_name || newVaultName}"`, 'success');
  };

  const executeLockVault = useCallback(async () => {
    setIsLocking(true);
    setUnsavedAction(null);
    try {
      await tauriApi.lockVault();
    } catch {
      // ignore
    }
    window.setTimeout(() => {
      setIsUnlocked(false);
      setItems([]);
      setCategories([]);
      setTags([]);
      setSelectedItemId(null);
      setIsDirty(false);
      setIsItemDirty(false);
      setAutoLockCountdown(null);
      setMobileShowDetail(false);
      setIsLocking(false);
      showToast('Vault locked and memory zeroized.', 'info');
    }, 360);
  }, [showToast]);

  const requestLockVault = useCallback(() => {
    if (!isUnlocked) return;
    if (isDirty || isItemDirty) {
      setUnsavedAction('lock');
      return;
    }
    executeLockVault();
  }, [isUnlocked, isDirty, isItemDirty, executeLockVault]);

  const requestCloseApp = useCallback(() => {
    if (isUnlocked && (isDirty || isItemDirty)) {
      setUnsavedAction('close');
      return;
    }
    tauriApi.forceCloseWindow();
  }, [isUnlocked, isDirty, isItemDirty]);

  useEffect(() => {
    if (!isResizingList) return;
    const handleMouseMove = (e: MouseEvent) => {
      if (!layoutRef.current) return;
      const rect = layoutRef.current.getBoundingClientRect();
      const maxAllowed = Math.min(560, Math.max(280, rect.width - 360));
      const nextWidth = Math.max(210, Math.min(maxAllowed, Math.round(e.clientX - rect.left)));
      setListWidth(nextWidth);
    };
    const handleMouseUp = () => {
      setIsResizingList(false);
      try {
        localStorage.setItem('haven-list-width', String(listWidth));
      } catch {
        // ignore
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizingList, listWidth]);

  // Listen to Tauri close-requested event
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    if (window.__TAURI__?.event?.listen) {
      window.__TAURI__.event
        .listen('close-requested', () => {
          requestCloseApp();
        })
        .then((fn) => {
          unlisten = fn;
        })
        .catch(() => undefined);
    }
    return () => {
      if (unlisten) unlisten();
    };
  }, [requestCloseApp]);

  // Inactivity Auto-Lock (15s advance warning; any activity cancels and resets)
  useEffect(() => {
    if (!isUnlocked || prefs.autoLockMinutes <= 0) return;

    const totalMs = prefs.autoLockMinutes * 60 * 1000;
    const warningLeadMs = Math.min(15000, Math.floor(totalMs / 4));
    const triggerAtMs = Math.max(1000, totalMs - warningLeadMs);
    const countdownSecs = Math.max(5, Math.round(warningLeadMs / 1000));

    const resetTimer = () => {
      setAutoLockCountdown((prev) => (prev !== null ? null : prev));
      if (inactivityTimerRef.current) window.clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = window.setTimeout(() => {
        setAutoLockCountdown(countdownSecs);
      }, triggerAtMs);
    };

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      if (inactivityTimerRef.current) window.clearTimeout(inactivityTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [isUnlocked, prefs.autoLockMinutes]);

  // Countdown tick once auto-lock warning is active (only explicit Cancel resets it)
  useEffect(() => {
    if (autoLockCountdown === null) return;
    if (autoLockCountdown <= 0) {
      executeLockVault();
      return;
    }
    const tick = window.setTimeout(() => {
      setAutoLockCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(tick);
  }, [autoLockCountdown, executeLockVault]);

  // Lock When Switching Away (Tauri window-blurred event + DOM blur fallback)
  useEffect(() => {
    if (!isUnlocked || !prefs.lockOnBlur) return;
    const onBlur = () => executeLockVault();
    window.addEventListener('blur', onBlur);

    let unlisten: (() => void) | undefined;
    if (window.__TAURI__?.event?.listen) {
      window.__TAURI__.event
        .listen('window-blurred', onBlur)
        .then((fn) => {
          unlisten = fn;
        })
        .catch(() => undefined);
    }

    return () => {
      window.removeEventListener('blur', onBlur);
      if (unlisten) unlisten();
    };
  }, [isUnlocked, prefs.lockOnBlur, executeLockVault]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b' && isUnlocked) {
        e.preventDefault();
        setSidebarCollapsed((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l' && isUnlocked) {
        e.preventDefault();
        requestLockVault();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && isUnlocked) {
        e.preventDefault();
        if (isDirty) {
          persistVault(items, categories, tags, vaultName);
        }
      } else if (e.key === 'Escape') {
        setAddItemOpen(false);
        setCustomFieldOpen(false);
        setAuditOpen(false);
        setSettingsOpen(false);
        setCategoryTagOpen(false);
        setGeneratorOpen(false);
        setDeleteTargetId(null);
        setUnsavedAction(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isUnlocked, isDirty, requestLockVault, persistVault, items, categories, tags, vaultName]);

  const handleCopyText = useCallback(
    async (value: string, label: string) => {
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied to clipboard.`, 'success');
        if (prefs.clipboardClearSeconds > 0) {
          if (clipboardTimerRef.current) window.clearTimeout(clipboardTimerRef.current);
          clipboardTimerRef.current = window.setTimeout(() => {
            tauriApi.clearClipboard();
          }, prefs.clipboardClearSeconds * 1000);
        }
      } catch {
        showToast('Unable to access clipboard.', 'danger');
      }
    },
    [prefs.clipboardClearSeconds, showToast],
  );

  // Filtered & sorted items
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (activeFilter === 'archived') {
        if (!item.archived) return false;
      } else {
        if (item.archived) return false;
        if (activeFilter === 'logins' && item.type_id !== 'login') return false;
        if (activeFilter === 'notes' && item.type_id !== 'secure_note') return false;
        if (activeFilter === 'cards' && item.type_id !== 'credit_card') return false;
        if (activeFilter === 'servers' && item.type_id !== 'server') return false;
        if (activeFilter === 'favorites' && !item.favorite) return false;
        if (activeFilter.startsWith('category:')) {
          const catId = activeFilter.slice('category:'.length);
          if (item.category_id !== catId) return false;
        }
        if (activeFilter.startsWith('tag:')) {
          const tagId = activeFilter.slice('tag:'.length);
          if (!item.tag_ids.includes(tagId)) return false;
        }
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.username.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title_asc') return a.title.localeCompare(b.title);
      if (sortBy === 'title_desc') return b.title.localeCompare(a.title);
      if (sortBy === 'modified_desc') return b.modified_at - a.modified_at;
      return a.created_at - b.created_at;
    });
  }, [items, activeFilter, searchQuery, sortBy]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) || null,
    [items, selectedItemId],
  );

  const auditReport = useMemo(() => runSecurityAudit(items), [items]);

  const headerText = useMemo(() => {
    const base = (() => {
      if (activeFilter.startsWith('category:')) {
        const cat = categories.find((c) => c.id === activeFilter.slice(9));
        return { heading: cat ? cat.name : 'Category', subheading: 'Filtered by category' };
      }
      if (activeFilter.startsWith('tag:')) {
        const tag = tags.find((t) => t.id === activeFilter.slice(4));
        return { heading: tag ? `#${tag.name}` : 'Tag', subheading: 'Filtered by tag' };
      }
      return FILTER_HEADINGS[activeFilter] || FILTER_HEADINGS.all;
    })();
    if (searchQuery.trim()) {
      const n = filteredItems.length;
      return { ...base, subheading: `${n} ${n === 1 ? 'result' : 'results'} for \u201C${searchQuery.trim()}\u201D` };
    }
    return base;
  }, [activeFilter, categories, tags, searchQuery, filteredItems.length]);

  const trySelectItem = useCallback(
    (id: string) => {
      if (id === selectedItemId) {
        setMobileShowDetail(true);
        return;
      }
      if (isItemDirty) {
        setShakeSaveKey((k) => k + 1);
        return;
      }
      setSelectedItemId(id);
      setMobileShowDetail(true);
    },
    [selectedItemId, isItemDirty],
  );

  // List navigation & search shortcuts (declared after trySelectItem / filteredItems)
  useEffect(() => {
    if (!isUnlocked) return;
    const modalOpen =
      addItemOpen ||
      customFieldOpen ||
      auditOpen ||
      settingsOpen ||
      categoryTagOpen ||
      generatorOpen ||
      deleteTargetId !== null ||
      unsavedAction !== null;

    const isTyping = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      if (!el) return false;
      return (
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT' ||
        el.isContentEditable
      );
    };

    const onKey = (e: KeyboardEvent) => {
      if (modalOpen) return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if ((mod && key === 'f') || (!mod && e.key === '/' && !isTyping(e.target))) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }
      if (mod && key === 'n') {
        e.preventDefault();
        setAddItemOpen(true);
        return;
      }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !mod && !isTyping(e.target)) {
        if (filteredItems.length === 0) return;
        e.preventDefault();
        const idx = filteredItems.findIndex((i) => i.id === selectedItemId);
        const next =
          e.key === 'ArrowDown'
            ? Math.min(filteredItems.length - 1, idx + 1)
            : Math.max(0, idx - 1);
        trySelectItem(filteredItems[next].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    isUnlocked,
    addItemOpen,
    customFieldOpen,
    auditOpen,
    settingsOpen,
    categoryTagOpen,
    generatorOpen,
    deleteTargetId,
    unsavedAction,
    filteredItems,
    selectedItemId,
    trySelectItem,
  ]);

  // Item mutations
  const handleAddItem = (newItem: VaultItem) => {
    const next = [newItem, ...items];
    setItems(next);
    setSelectedItemId(newItem.id);
    setIsDirty(true);
    setMobileShowDetail(true);
    showToast(`Added "${newItem.title}".`, 'success');
  };

  const handleSaveItem = (updated: VaultItem) => {
    const next = items.map((it) => (it.id === updated.id ? updated : it));
    setItems(next);
    setIsDirty(true);
    showToast(`Updated "${updated.title}".`, 'success');
  };

  const handleToggleFavorite = (id: string) => {
    const next = items.map((it) =>
      it.id === id ? { ...it, favorite: !it.favorite, modified_at: Math.floor(Date.now() / 1000) } : it,
    );
    setItems(next);
    setIsDirty(true);
  };

  const handleDuplicateItem = (id: string) => {
    const orig = items.find((i) => i.id === id);
    if (!orig) return;
    const now = Math.floor(Date.now() / 1000);
    const copy: VaultItem = {
      ...JSON.parse(JSON.stringify(orig)),
      id: ensureUuid(),
      title: `${orig.title} (Copy)`,
      created_at: now,
      modified_at: now,
      _username_fid: undefined,
      _password_fid: undefined,
      _url_fid: undefined,
      _notes_fid: undefined,
      _type_fid: undefined,
    };
    setItems([copy, ...items]);
    setSelectedItemId(copy.id);
    setIsDirty(true);
    showToast(`Duplicated "${orig.title}".`, 'info');
  };

  const handleToggleArchive = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const nextArchived = !target.archived;
    const next = items.map((it) =>
      it.id === id ? { ...it, archived: nextArchived, modified_at: Math.floor(Date.now() / 1000) } : it,
    );
    setItems(next);
    setIsDirty(true);
    showToast(nextArchived ? 'Item moved to Archive.' : 'Item restored from Archive.', 'info');
  };

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    const target = items.find((i) => i.id === deleteTargetId);
    const next = items.filter((i) => i.id !== deleteTargetId);
    setItems(next);
    if (selectedItemId === deleteTargetId) {
      setSelectedItemId(next[0]?.id ?? null);
      setMobileShowDetail(false);
    }
    setDeleteTargetId(null);
    setIsDirty(true);
    showToast(`Deleted "${target?.title || 'item'}".`, 'warning');
  };

  const handleAddCustomField = (field: CustomField) => {
    if (!selectedItem) return;
    const updated: VaultItem = {
      ...selectedItem,
      fields: [...selectedItem.fields, field],
      modified_at: Math.floor(Date.now() / 1000),
    };
    handleSaveItem(updated);
  };

  // Categories & Tags mutations
  const handleAddCategory = (name: string) => {
    setCategories((prev) => [...prev, { id: ensureUuid(), name, description: null, icon: null, color: null }]);
    setIsDirty(true);
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setItems((prev) => prev.map((it) => (it.category_id === id ? { ...it, category_id: null } : it)));
    if (activeFilter === `category:${id}`) setActiveFilter('all');
    setIsDirty(true);
  };

  const handleAddTag = (name: string) => {
    setTags((prev) => [...prev, { id: ensureUuid(), name, color: null }]);
    setIsDirty(true);
  };

  const handleDeleteTag = (id: string) => {
    setTags((prev) => prev.filter((t) => t.id !== id));
    setItems((prev) =>
      prev.map((it) => ({ ...it, tag_ids: it.tag_ids.filter((tid) => tid !== id) })),
    );
    if (activeFilter === `tag:${id}`) setActiveFilter('all');
    setIsDirty(true);
  };

  return (
    <div id="app">
      <Titlebar
        isUnlocked={isUnlocked}
        onToggleSidebar={() => {
          if (window.innerWidth <= 819) {
            setMobileSidebarOpen((v) => !v);
          } else {
            setSidebarCollapsed((v) => !v);
          }
        }}
        onRequestClose={requestCloseApp}
      />

      {mobileSidebarOpen && (
        <div
          className="sidebar-backdrop show"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {!isUnlocked ? (
        <AuthScreen
          recentVaults={recentVaults}
          onRemoveRecentVault={removeRecentVault}
          onUnlockVault={handleUnlockVault}
          onCreateVault={handleCreateVault}
          onToggleTheme={toggleTheme}
        />
      ) : (
        <div id="dashboard-screen" className="screen active">
          <Sidebar
            vaultName={vaultName}
            items={items}
            categories={categories}
            tags={tags}
            activeFilter={activeFilter}
            auditScore={auditReport.score}
            isDirty={isDirty}
            isSaving={isSaving}
            isCollapsed={sidebarCollapsed}
            isMobileOpen={mobileSidebarOpen}
            onSelectFilter={(filter) => {
              setActiveFilter(filter);
              setMobileSidebarOpen(false);
            }}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onOpenCategoryTagModal={() => setCategoryTagOpen(true)}
            onOpenSecurityAudit={() => setAuditOpen(true)}
            onOpenGenerator={() => setGeneratorOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onSaveVault={() => persistVault(items, categories, tags, vaultName)}
            onLockVault={requestLockVault}
          />

          <main className="app-workspace">
            <header className="app-header">
              <div className="workspace-title">
                <span>{headerText.subheading}</span>
                <h2>{headerText.heading}</h2>
              </div>

              <div className="search-nested-box">
                <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search vault...  (Ctrl+F)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      setSearchQuery('');
                      (e.target as HTMLInputElement).blur();
                    }
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    aria-label="Clear search"
                    title="Clear search (Esc)"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="header-controls-right">
                <div className="sort-select-box">
                  <select
                    aria-label="Sort items"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                  >
                    <option value="title_asc">A → Z</option>
                    <option value="title_desc">Z → A</option>
                    <option value="modified_desc">Recent</option>
                    <option value="created_desc">Oldest</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="theme-toggle"
                  onClick={toggleTheme}
                  aria-label="Switch theme"
                >
                  <svg className="theme-icon-sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                  <svg className="theme-icon-moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="theme-toggle"
                  onClick={() => setSettingsOpen(true)}
                  aria-label="Open Settings"
                  title="Settings"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="pill-cta-btn btn-primary-terracotta"
                  title="Add Item (Ctrl+N)"
                  onClick={() => setAddItemOpen(true)}
                >
                  <span className="btn-label-text">Add Item</span>
                  <span className="btn-trailing-icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
              </div>
            </header>

            <div
              ref={layoutRef}
              className={`asymmetrical-layout ${isResizingList ? 'is-resizing' : ''}`}
              style={{ '--list-width': `${listWidth}px` } as React.CSSProperties}
            >
              <ItemList
                items={filteredItems}
                selectedItemId={selectedItemId}
                showUsername={prefs.showUsernameInList}
                isHiddenMobile={mobileShowDetail}
                dirtyItemId={isItemDirty ? selectedItemId : null}
                emptyKind={
                  items.length === 0
                    ? 'vault'
                    : searchQuery.trim()
                      ? 'search'
                      : 'filter'
                }
                onAddItem={() => setAddItemOpen(true)}
                onClearSearch={() => setSearchQuery('')}
                onSelectItem={trySelectItem}
                onToggleFavorite={handleToggleFavorite}
              />

              <div
                className={`panel-resizer ${isResizingList ? 'active' : ''}`}
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize items list"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsResizingList(true);
                }}
              />

              <ItemDetail
                item={selectedItem}
                categories={categories}
                tags={tags}
                isHiddenMobile={!mobileShowDetail}
                shakeSaveKey={shakeSaveKey}
                getPendingDraftRef={getPendingDraftRef}
                onDirtyChange={setIsItemDirty}
                onBackMobile={() => setMobileShowDetail(false)}
                onSaveItem={handleSaveItem}
                onToggleFavorite={handleToggleFavorite}
                onDuplicateItem={handleDuplicateItem}
                onToggleArchive={handleToggleArchive}
                onRequestDelete={(id) => setDeleteTargetId(id)}
                onOpenAddCustomField={() => setCustomFieldOpen(true)}
                onCopyText={handleCopyText}
              />
            </div>
          </main>
        </div>
      )}

      {/* MODALS */}
      <AddItemModal
        open={addItemOpen}
        onClose={() => setAddItemOpen(false)}
        onAdd={handleAddItem}
      />

      <CustomFieldModal
        open={customFieldOpen}
        onClose={() => setCustomFieldOpen(false)}
        onAddField={handleAddCustomField}
      />

      <SecurityAuditModal
        open={auditOpen}
        report={auditReport}
        onClose={() => setAuditOpen(false)}
        onSelectIssueItem={(id) => {
          setActiveFilter('all');
          trySelectItem(id);
        }}
      />

      <SettingsModal
        open={settingsOpen}
        prefs={prefs}
        onUpdatePrefs={updatePrefs}
        onClearRecentVaults={clearRecentVaults}
        onClose={() => setSettingsOpen(false)}
      />

      <CategoryTagModal
        open={categoryTagOpen}
        categories={categories}
        tags={tags}
        onClose={() => setCategoryTagOpen(false)}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onAddTag={handleAddTag}
        onDeleteTag={handleDeleteTag}
      />

      <GeneratorModal
        open={generatorOpen}
        onClose={() => setGeneratorOpen(false)}
        onCopyText={handleCopyText}
      />

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        variant="danger"
        eyebrow="Confirm Action"
        title="Delete Item Permanently?"
        description="Havens does not have a Trash bin yet. Deleting this item will permanently remove it when you save."
        confirmLabel="Delete Item"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
      />

      <ConfirmModal
        open={unsavedAction !== null}
        variant="warning"
        eyebrow="Unsaved Changes"
        title={unsavedAction === 'close' ? 'Save before closing?' : 'Save before locking?'}
        description={
          unsavedAction === 'close'
            ? 'You have unsaved changes. Closing now will discard them from memory.'
            : 'You have unsaved changes. Locking now will discard them from memory.'
        }
        confirmLabel={unsavedAction === 'close' ? 'Save & Close' : 'Save & Lock'}
        secondaryActionLabel={unsavedAction === 'close' ? 'Discard & Close' : 'Discard & Lock'}
        onCancel={() => setUnsavedAction(null)}
        onSecondaryAction={() => {
          if (unsavedAction === 'close') {
            tauriApi.forceCloseWindow();
          } else {
            executeLockVault();
          }
        }}
        onConfirm={async () => {
          const pending = getPendingDraftRef.current?.();
          const nextItems = pending
            ? items.map((it) => (it.id === pending.id ? pending : it))
            : items;
          if (pending) {
            setItems(nextItems);
            setIsItemDirty(false);
          }
          await persistVault(nextItems, categories, tags, vaultName, true);
          if (unsavedAction === 'close') {
            tauriApi.forceCloseWindow();
          } else {
            executeLockVault();
          }
        }}
      />

      <LockingOverlay visible={isLocking} />

      {autoLockCountdown !== null && (
        <div className="autolock-warning-hud" role="alert">
          <div className="toast-icon-wrap" style={{ background: 'rgba(235, 140, 20, 0.16)', color: '#d97706' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div className="toast-content">
            <div className="toast-title">Inactivity Auto-Lock</div>
            <div className="toast-msg">
              Haven is idle and will lock in <strong>{autoLockCountdown}s</strong>. Move or press any key to stay unlocked.
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};

export default App;
