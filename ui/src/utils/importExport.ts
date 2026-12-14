import type { VaultItem } from '../types/vault';
import { ensureUuid } from './itemAdapter';

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseImportData(
  format: 'csv' | 'bitwarden' | 'haven_json',
  content: string,
): VaultItem[] {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new Error('Import content is empty.');
  }
  const now = Math.floor(Date.now() / 1000);

  if (format === 'haven_json') {
    const parsed = JSON.parse(trimmed);
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : null;
    if (!list) {
      throw new Error('Invalid Haven JSON format. Expected an array or { items: [...] }.');
    }
    return list.map((raw: Partial<VaultItem>) => ({
      id: ensureUuid(),
      title: String(raw.title || 'Imported Item'),
      type_id: raw.type_id || 'login',
      username: String(raw.username || ''),
      password: String(raw.password || ''),
      url: String(raw.url || ''),
      notes: String(raw.notes || ''),
      favorite: Boolean(raw.favorite),
      archived: Boolean(raw.archived),
      category_id: null,
      tag_ids: [],
      fields: Array.isArray(raw.fields) ? raw.fields : [],
      created_at: now,
      modified_at: now,
    }));
  }

  if (format === 'bitwarden') {
    const parsed = JSON.parse(trimmed);
    const list = Array.isArray(parsed.items) ? parsed.items : [];
    if (list.length === 0) {
      throw new Error('No items found in Bitwarden JSON.');
    }
    return list.map((bw: Record<string, unknown>) => {
      const login = (bw.login as Record<string, unknown>) || {};
      const uris = Array.isArray(login.uris) ? login.uris : [];
      const firstUri = uris[0] && typeof uris[0] === 'object' ? String((uris[0] as Record<string, unknown>).uri || '') : '';
      return {
        id: ensureUuid(),
        title: String(bw.name || 'Imported Bitwarden Item'),
        type_id: bw.type === 2 ? 'secure_note' : bw.type === 3 ? 'credit_card' : 'login',
        username: String(login.username || ''),
        password: String(login.password || ''),
        url: firstUri,
        notes: String(bw.notes || ''),
        favorite: Boolean(bw.favorite),
        archived: false,
        category_id: null,
        tag_ids: [],
        fields: [],
        created_at: now,
        modified_at: now,
      } satisfies VaultItem;
    });
  }

  // Generic CSV: expects header row or columns title,username,password,url,notes
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) {
    throw new Error('CSV content is empty.');
  }

  const firstCols = parseCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.includes('title') ||
    firstCols.includes('name') ||
    firstCols.includes('username') ||
    firstCols.includes('password');

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const titleIdx = hasHeader ? Math.max(0, firstCols.findIndex((c) => c === 'title' || c === 'name')) : 0;
  const userIdx = hasHeader ? firstCols.findIndex((c) => c === 'username' || c === 'login_username' || c === 'email') : 1;
  const passIdx = hasHeader ? firstCols.findIndex((c) => c === 'password' || c === 'login_password') : 2;
  const urlIdx = hasHeader ? firstCols.findIndex((c) => c === 'url' || c === 'login_uri' || c === 'website') : 3;
  const notesIdx = hasHeader ? firstCols.findIndex((c) => c === 'notes' || c === 'note') : 4;

  return dataLines.map((line) => {
    const cols = parseCsvLine(line);
    return {
      id: ensureUuid(),
      title: cols[titleIdx] || 'Imported Item',
      type_id: 'login',
      username: userIdx >= 0 ? cols[userIdx] || '' : '',
      password: passIdx >= 0 ? cols[passIdx] || '' : '',
      url: urlIdx >= 0 ? cols[urlIdx] || '' : '',
      notes: notesIdx >= 0 ? cols[notesIdx] || '' : '',
      favorite: false,
      archived: false,
      category_id: null,
      tag_ids: [],
      fields: [],
      created_at: now,
      modified_at: now,
    };
  });
}

function escapeCsvCell(val: string): string {
  if (/[",\r\n]/.test(val)) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function formatExportData(format: 'csv' | 'haven_json', items: VaultItem[]): string {
  if (format === 'haven_json') {
    return JSON.stringify(
      {
        exported_at: new Date().toISOString(),
        items: items.map(({ _username_fid, _password_fid, _url_fid, _notes_fid, _type_fid, ...rest }) => rest),
      },
      null,
      2,
    );
  }

  const header = ['title', 'type', 'username', 'password', 'url', 'notes'];
  const rows = items.map((it) =>
    [it.title, it.type_id, it.username, it.password, it.url, it.notes]
      .map((cell) => escapeCsvCell(cell || ''))
      .join(','),
  );
  return [header.join(','), ...rows].join('\n');
}
