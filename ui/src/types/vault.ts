export type BackendFieldType =
  | 'Text'
  | 'Password'
  | 'Url'
  | 'Note'
  | 'File'
  | { Custom: string };

export interface BackendField {
  id: string;
  name: string;
  field_type: BackendFieldType;
  value: string;
}

export interface BackendItem {
  id: string;
  title: string;
  type_id?: string | null;
  category_id: string | null;
  tag_ids: string[];
  fields: BackendField[];
  is_favorite: boolean;
  is_archived: boolean;
  created_at: number;
  updated_at: number;
}

export interface BackendCategory {
  id: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
}

export interface BackendTag {
  id: string;
  name: string;
  color?: string | null;
}

export interface BackendVaultPayload {
  vault_name: string;
  items: BackendItem[];
  categories: BackendCategory[];
  tags: BackendTag[];
}

export type ItemTypeId = 'login' | 'secure_note' | 'credit_card' | 'server';

export type CustomFieldType = 'text' | 'password' | 'totp' | 'url' | 'note' | 'number';

export interface CustomField {
  id: string;
  label: string;
  value: string;
  type: CustomFieldType;
}

export interface VaultItem {
  id: string;
  title: string;
  type_id: ItemTypeId;
  username: string;
  password: string;
  url: string;
  notes: string;
  favorite: boolean;
  archived: boolean;
  category_id: string | null;
  tag_ids: string[];
  fields: CustomField[];
  created_at: number;
  modified_at: number;
  _username_fid?: string;
  _password_fid?: string;
  _url_fid?: string;
  _notes_fid?: string;
  _type_fid?: string;
}

export interface RecentVault {
  path: string;
  label: 'Opened' | 'Created';
  timestamp: number;
}

export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppPreferences {
  theme: ThemeMode;
  autoLockMinutes: number;
  clipboardClearSeconds: number;
  lockOnBlur: boolean;
  showUsernameInList: boolean;
}

export type FilterType =
  | 'all'
  | 'logins'
  | 'notes'
  | 'cards'
  | 'servers'
  | 'favorites'
  | 'archived'
  | `category:${string}`
  | `tag:${string}`;

export type SortOption = 'title_asc' | 'title_desc' | 'modified_desc' | 'created_desc';

export interface AuditIssue {
  itemId: string;
  title: string;
  reason: string;
  severity: 'danger' | 'warning';
}

export interface AuditReport {
  score: number;
  title: string;
  description: string;
  issues: AuditIssue[];
}

export type ToastKind = 'info' | 'success' | 'warning' | 'danger';

export interface ToastData {
  id: number;
  message: string;
  kind: ToastKind;
  title?: string;
}
