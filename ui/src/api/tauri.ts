import type {
  BackendCategory,
  BackendItem,
  BackendTag,
  BackendVaultPayload,
} from '../types/vault';
import { ensureUuid } from '../utils/itemAdapter';

declare global {
  interface Window {
    __TAURI_INTERNALS__?: {
      invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
    };
    __TAURI__?: {
      core?: {
        invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
      };
      invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
      event?: {
        listen?: (event: string, cb: () => void) => Promise<() => void>;
      };
    };
  }
}

export function isTauriEnvironment(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.__TAURI_INTERNALS__?.invoke || window.__TAURI__?.core?.invoke || window.__TAURI__?.invoke)
  );
}

export async function invokeTauri<T = unknown>(
  cmd: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  if (window.__TAURI_INTERNALS__?.invoke) {
    return window.__TAURI_INTERNALS__.invoke<T>(cmd, args);
  }
  if (window.__TAURI__?.core?.invoke) {
    return window.__TAURI__.core.invoke<T>(cmd, args);
  }
  if (window.__TAURI__?.invoke) {
    return window.__TAURI__.invoke<T>(cmd, args);
  }

  console.warn(`[Browser Mock Fallback] ${cmd}`, args);
  return mockInvoke(cmd, args) as T;
}

const mockStore: { payload: BackendVaultPayload | null; hint: string | null } = {
  payload: null,
  hint: null,
};

function createDemoPayload(vaultName: string): BackendVaultPayload {
  const now = Math.floor(Date.now() / 1000);
  const catWork = ensureUuid();
  const catPersonal = ensureUuid();
  const tagProd = ensureUuid();
  const tagPriority = ensureUuid();

  return {
    vault_name: vaultName,
    categories: [
      { id: catWork, name: 'Work', description: null, icon: null, color: null },
      { id: catPersonal, name: 'Personal', description: null, icon: null, color: null },
    ],
    tags: [
      { id: tagProd, name: 'production', color: null },
      { id: tagPriority, name: 'priority', color: null },
    ],
    items: [
      {
        id: ensureUuid(),
        title: 'Google Workspace',
        category_id: catWork,
        tag_ids: [tagProd, tagPriority],
        is_favorite: true,
        is_archived: false,
        created_at: now - 86400,
        updated_at: now - 3600,
        fields: [
          { id: ensureUuid(), name: 'Username', field_type: 'Text', value: 'dev@haven.io' },
          { id: ensureUuid(), name: 'Password', field_type: 'Password', value: 'SuperSecretPassword123!' },
          { id: ensureUuid(), name: 'URL', field_type: 'Url', value: 'https://accounts.google.com' },
          { id: ensureUuid(), name: 'Notes', field_type: 'Note', value: 'Primary developer account & SSO access' },
          { id: ensureUuid(), name: '_type', field_type: { Custom: '_type' }, value: 'login' },
        ],
      },
      {
        id: ensureUuid(),
        title: 'Production Server SSH',
        category_id: catWork,
        tag_ids: [tagProd],
        is_favorite: false,
        is_archived: false,
        created_at: now - 172800,
        updated_at: now - 7200,
        fields: [
          { id: ensureUuid(), name: 'Username', field_type: 'Text', value: 'ubuntu' },
          { id: ensureUuid(), name: 'Password', field_type: 'Password', value: 'SSH_Key_Passphrase_99$' },
          { id: ensureUuid(), name: 'URL', field_type: 'Url', value: 'ssh://192.168.1.100' },
          { id: ensureUuid(), name: 'Notes', field_type: 'Note', value: 'Main cluster jump host' },
          { id: ensureUuid(), name: '_type', field_type: { Custom: '_type' }, value: 'server' },
        ],
      },
    ],
  };
}

function mockInvoke(cmd: string, args: Record<string, unknown>): unknown {
  if (cmd === 'choose_vault_path') {
    const mode = args.mode === 'create' ? 'create' : 'unlock';
    return mode === 'create' ? 'My_Haven_Vault.hvlt' : 'Haven_Vault.hvlt';
  }
  if (cmd === 'unlock_vault') {
    const path = String(args.path || 'Haven_Vault.hvlt');
    const name = path.split(/[/\\]/).pop()?.replace(/\.hvlt$/i, '') || 'Haven Vault';
    if (!mockStore.payload) {
      mockStore.payload = createDemoPayload(name);
    }
    return mockStore.payload;
  }
  if (cmd === 'create_vault') {
    const vaultName = String(args.vaultName || args.vault_name || 'Haven Vault');
    mockStore.hint = typeof args.hint === 'string' && args.hint.trim() ? args.hint.trim() : null;
    mockStore.payload = {
      vault_name: vaultName,
      items: [],
      categories: [],
      tags: [],
    };
    return mockStore.payload;
  }
  if (cmd === 'get_vault_hint') {
    return mockStore.hint;
  }
  if (cmd === 'check_vault_exists') {
    return true;
  }
  if (cmd === 'save_vault') {
    if (mockStore.payload) {
      mockStore.payload = {
        vault_name: String(args.vaultName || mockStore.payload.vault_name),
        items: (args.items as BackendItem[]) || mockStore.payload.items,
        categories: (args.categories as BackendCategory[]) || mockStore.payload.categories,
        tags: (args.tags as BackendTag[]) || mockStore.payload.tags,
      };
    }
    return null;
  }
  if (cmd === 'lock_vault') {
    return null;
  }
  if (cmd === 'list_items') {
    return mockStore.payload?.items ?? [];
  }
  if (cmd === 'add_item') {
    const now = Math.floor(Date.now() / 1000);
    return {
      id: ensureUuid(),
      title: String(args.title || 'New Item'),
      category_id: null,
      tag_ids: [],
      fields: [],
      is_favorite: false,
      is_archived: false,
      created_at: now,
      updated_at: now,
    } satisfies BackendItem;
  }
  return null;
}

export const tauriApi = {
  unlockVault: (path: string, password: string) =>
    invokeTauri<BackendVaultPayload>('unlock_vault', { path, password }),

  createVault: (path: string, password: string, vaultName: string, hint: string | null = null) =>
    invokeTauri<BackendVaultPayload>('create_vault', { path, password, vaultName, hint }),

  getVaultHint: (path: string) =>
    invokeTauri<string | null>('get_vault_hint', { path }),

  checkVaultExists: async (path: string): Promise<boolean> => {
    try {
      return await invokeTauri<boolean>('check_vault_exists', { path });
    } catch {
      // Fallback before check_vault_exists is registered in Rust: probe via get_vault_hint
      try {
        await invokeTauri<string | null>('get_vault_hint', { path });
        return true;
      } catch (err) {
        const msg = String(err).toLowerCase();
        if (
          msg.includes('not found') ||
          msg.includes('cannot find the path') ||
          msg.includes('cannot find the file') ||
          msg.includes('no such file') ||
          msg.includes('os error 2') ||
          msg.includes('os error 3')
        ) {
          return false;
        }
        return true;
      }
    }
  },

  saveVault: (
    items: BackendItem[],
    categories: BackendCategory[],
    tags: BackendTag[],
    vaultName: string,
  ) =>
    invokeTauri<void>('save_vault', {
      items,
      categories,
      tags,
      vaultName,
    }),

  lockVault: () => invokeTauri<void>('lock_vault'),

  listItems: () => invokeTauri<BackendItem[]>('list_items'),

  addItem: (title: string) => invokeTauri<BackendItem>('add_item', { title }),

  chooseVaultPath: (mode: 'unlock' | 'create') =>
    invokeTauri<string | null>('choose_vault_path', { mode }),

  minimizeWindow: () => invokeTauri<void>('minimize_window').catch(() => undefined),

  toggleMaximizeWindow: () => invokeTauri<void>('toggle_maximize_window').catch(() => undefined),

  closeWindow: () => invokeTauri<void>('close_window').catch(() => undefined),

  forceCloseWindow: () => invokeTauri<void>('force_close_window').catch(() => undefined),

  startDraggingWindow: () => invokeTauri<void>('start_dragging_window').catch(() => undefined),

  clearClipboard: async () => {
    try {
      await invokeTauri<void>('clear_clipboard');
    } catch {
      await navigator.clipboard.writeText('').catch(() => undefined);
    }
  },

  openExternalUrl: async (url: string) => {
    try {
      await invokeTauri<void>('open_external_url', { url });
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  },
};
