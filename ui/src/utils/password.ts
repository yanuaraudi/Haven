export interface PasswordStrength {
  label: string;
  color: string;
  score: number;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { label: '—', color: 'var(--ink-faint)', score: 0 };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Weak', color: 'var(--danger)', score };
  if (score === 2) return { label: 'Fair', color: 'var(--warning)', score };
  if (score === 3 || score === 4) return { label: 'Good', color: 'var(--accent-strong)', score };
  return { label: 'Strong', color: 'var(--success)', score };
}

function getCryptoRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export function generateRandomPassword(
  length: number,
  useUpper: boolean,
  useLower: boolean,
  useNumbers: boolean,
  useSymbols: boolean,
): string {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()-_=+[]{}|;:,.<>?';

  let charset = '';
  const required: string[] = [];
  if (useUpper) {
    charset += upper;
    required.push(upper[getCryptoRandomInt(upper.length)]);
  }
  if (useLower) {
    charset += lower;
    required.push(lower[getCryptoRandomInt(lower.length)]);
  }
  if (useNumbers) {
    charset += numbers;
    required.push(numbers[getCryptoRandomInt(numbers.length)]);
  }
  if (useSymbols) {
    charset += symbols;
    required.push(symbols[getCryptoRandomInt(symbols.length)]);
  }

  if (!charset) {
    charset = lower + numbers;
  }

  const chars: string[] = [...required];
  while (chars.length < length) {
    chars.push(charset[getCryptoRandomInt(charset.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = getCryptoRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.slice(0, length).join('');
}

export function generatePronounceablePassword(
  syllables: number,
  capitalize: boolean,
  addNumbers: boolean,
  addSymbol: boolean,
): string {
  const consonants = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'z', 'br', 'ch', 'dr', 'fl', 'gr', 'kr', 'ph', 'pl', 'pr', 'sh', 'st', 'tr'];
  const vowels = ['a', 'e', 'i', 'o', 'u', 'ae', 'ai', 'ea', 'io', 'ou'];
  const symbols = ['!', '@', '#', '$', '%', '&', '*'];

  let word = '';
  for (let i = 0; i < syllables; i++) {
    const c = consonants[getCryptoRandomInt(consonants.length)];
    const v = vowels[getCryptoRandomInt(vowels.length)];
    word += c + v;
  }

  if (capitalize && word.length > 0) {
    word = word[0].toUpperCase() + word.slice(1);
  }
  if (addNumbers) {
    word += String(10 + getCryptoRandomInt(90));
  }
  if (addSymbol) {
    word += symbols[getCryptoRandomInt(symbols.length)];
  }
  return word;
}
