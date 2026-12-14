import type {
  BackendField,
  BackendFieldType,
  BackendItem,
  CustomField,
  CustomFieldType,
  ItemTypeId,
  VaultItem,
} from '../types/vault';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function ensureUuid(id?: string | null): string {
  if (id && UUID_REGEX.test(id)) return id;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getFieldTypeString(ft: BackendFieldType): string {
  if (typeof ft === 'string') return ft.toLowerCase();
  if (ft && typeof ft === 'object' && 'Custom' in ft) {
    return String(ft.Custom).toLowerCase();
  }
  return 'text';
}

function mapCustomFieldType(ft: BackendFieldType): CustomFieldType {
  const s = getFieldTypeString(ft);
  if (s === 'password' || s === 'secret') return 'password';
  if (s === 'totp') return 'totp';
  if (s === 'url') return 'url';
  if (s === 'note') return 'note';
  if (s === 'number') return 'number';
  return 'text';
}

function toBackendFieldType(type: CustomFieldType): BackendFieldType {
  switch (type) {
    case 'password':
      return 'Password';
    case 'url':
      return 'Url';
    case 'note':
      return 'Note';
    case 'totp':
      return { Custom: 'totp' };
    case 'number':
      return { Custom: 'number' };
    default:
      return 'Text';
  }
}

export function normalizeItem(raw: BackendItem): VaultItem {
  let username = '';
  let password = '';
  let url = '';
  let notes = '';
  let typeId: ItemTypeId | null = null;
  let usernameFid: string | undefined;
  let passwordFid: string | undefined;
  let urlFid: string | undefined;
  let notesFid: string | undefined;
  let typeFid: string | undefined;

  const customFields: CustomField[] = [];

  for (const field of raw.fields || []) {
    const fName = (field.name || '').trim().toLowerCase();
    const fTypeStr = getFieldTypeString(field.field_type);

    if (fName === '_type' && fTypeStr === '_type') {
      const val = field.value as ItemTypeId;
      if (val === 'login' || val === 'secure_note' || val === 'credit_card' || val === 'server') {
        typeId = val;
        typeFid = field.id;
      }
      continue;
    }

    if ((fName === 'username' || fName === 'email') && !username && fTypeStr === 'text') {
      username = field.value || '';
      usernameFid = field.id;
    } else if (fName === 'password' && !password && fTypeStr === 'password') {
      password = field.value || '';
      passwordFid = field.id;
    } else if ((fName === 'url' || fName === 'website') && !url && fTypeStr === 'url') {
      url = field.value || '';
      urlFid = field.id;
    } else if ((fName === 'notes' || fName === 'note') && !notes && fTypeStr === 'note') {
      notes = field.value || '';
      notesFid = field.id;
    } else {
      customFields.push({
        id: ensureUuid(field.id),
        label: field.name || 'Custom Field',
        value: field.value || '',
        type: mapCustomFieldType(field.field_type),
      });
    }
  }

  if (!typeId) {
    if (notes && !username && !password && !url) {
      typeId = 'secure_note';
    } else if (url.toLowerCase().startsWith('ssh://')) {
      typeId = 'server';
    } else {
      typeId = 'login';
    }
  }

  const now = Math.floor(Date.now() / 1000);

  return {
    id: ensureUuid(raw.id),
    title: raw.title || 'Untitled Item',
    type_id: typeId,
    username,
    password,
    url,
    notes,
    favorite: Boolean(raw.is_favorite),
    archived: Boolean(raw.is_archived),
    category_id: raw.category_id ? ensureUuid(raw.category_id) : null,
    tag_ids: Array.isArray(raw.tag_ids) ? raw.tag_ids.map((t) => ensureUuid(t)) : [],
    fields: customFields,
    created_at: raw.created_at || now,
    modified_at: raw.updated_at || raw.created_at || now,
    _username_fid: usernameFid,
    _password_fid: passwordFid,
    _url_fid: urlFid,
    _notes_fid: notesFid,
    _type_fid: typeFid,
  };
}

export function denormalizeItem(item: VaultItem): BackendItem {
  const fields: BackendField[] = [];

  if (item.username) {
    fields.push({
      id: ensureUuid(item._username_fid),
      name: 'Username',
      field_type: 'Text',
      value: item.username,
    });
  }
  if (item.password) {
    fields.push({
      id: ensureUuid(item._password_fid),
      name: 'Password',
      field_type: 'Password',
      value: item.password,
    });
  }
  if (item.url) {
    fields.push({
      id: ensureUuid(item._url_fid),
      name: 'URL',
      field_type: 'Url',
      value: item.url,
    });
  }
  if (item.notes) {
    fields.push({
      id: ensureUuid(item._notes_fid),
      name: 'Notes',
      field_type: 'Note',
      value: item.notes,
    });
  }

  for (const cf of item.fields) {
    fields.push({
      id: ensureUuid(cf.id),
      name: cf.label || 'Custom Field',
      field_type: toBackendFieldType(cf.type),
      value: cf.value || '',
    });
  }

  fields.push({
    id: ensureUuid(item._type_fid),
    name: '_type',
    field_type: { Custom: '_type' },
    value: item.type_id,
  });

  return {
    id: ensureUuid(item.id),
    title: item.title || 'Untitled Item',
    category_id: item.category_id ? ensureUuid(item.category_id) : null,
    tag_ids: item.tag_ids.map((t) => ensureUuid(t)),
    fields,
    is_favorite: item.favorite,
    is_archived: item.archived,
    created_at: item.created_at,
    updated_at: item.modified_at,
  };
}
