import { PASSPHRASE_WORDS } from './password-generator-words';
export { PASSPHRASE_WORDS };

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase?: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous?: boolean;
  pronounceable?: boolean;
}

export interface PassphraseOptions {
  wordCount: number;
  separator: string;
  capitalizeWords: boolean;
  includeNumberInPassphrase: boolean;
}

export const MIN_PASSWORD_LENGTH = 4;
export const MAX_PASSWORD_LENGTH = 128;
export const DEFAULT_PASSWORD_LENGTH = 16;
export const MIN_PASSPHRASE_WORDS = 2;
export const MAX_PASSPHRASE_WORDS = 20;
export const DEFAULT_PASSPHRASE_WORDS = 4;

/** Cryptographically secure random integer with rejection sampling to eliminate modulo bias */
export function getSecureRandomIndex(max: number): number {
  if (max <= 1) return 0;
  const limit = Math.floor(0x100000000 / max) * max;
  const array = new Uint32Array(1);
  while (true) {
    crypto.getRandomValues(array);
    if (array[0] < limit) return array[0] % max;
  }
}

/** Generate a cryptographically secure random password */
export function generatePassword(opts: PasswordOptions): string {
  if (opts.pronounceable) {
    const cons = opts.excludeAmbiguous ? 'bcdfghjkmnpqrstvwxyz' : 'bcdfghjklmnpqrstvwxyz';
    const vows = 'aeiou';
    let pw = '';
    for (let i = 0; i < opts.length; i++) {
      const chars = i % 2 === 0 ? cons : vows;
      let char = chars[getSecureRandomIndex(chars.length)];
      if (opts.uppercase && (i === 0 || getSecureRandomIndex(4) === 0)) {
        char = char.toUpperCase();
      }
      pw += char;
    }
    return pw;
  }

  const upperSet = opts.excludeAmbiguous ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowerSet = opts.excludeAmbiguous ? 'abcdefghijkmnopqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
  const numSet = opts.excludeAmbiguous ? '23456789' : '0123456789';
  const symSet = opts.excludeAmbiguous ? '!@#$%^&*()_+-=[]{}|;:,.<>?' : '!@#$%^&*()_+-=[]{}|;\':",.<>?/';

  let chars = '';
  if (opts.uppercase) chars += upperSet;
  if (opts.lowercase !== false) chars += lowerSet;
  if (opts.numbers) chars += numSet;
  if (opts.symbols) chars += symSet;
  if (!chars) chars = lowerSet;

  let pw = '';
  for (let i = 0; i < opts.length; i++) {
    pw += chars[getSecureRandomIndex(chars.length)];
  }
  return pw;
}

/** Generate a Diceware-style passphrase */
export function generatePassphrase(opts: PassphraseOptions): string {
  const words: string[] = [];
  for (let i = 0; i < opts.wordCount; i++) {
    let w = PASSPHRASE_WORDS[getSecureRandomIndex(PASSPHRASE_WORDS.length)];
    if (opts.capitalizeWords) w = w.charAt(0).toUpperCase() + w.slice(1);
    words.push(w);
  }
  let phrase = words.join(opts.separator);
  if (opts.includeNumberInPassphrase) {
    const num = (getSecureRandomIndex(90) + 10).toString();
    phrase += `${opts.separator}${num}`;
  }
  return phrase;
}

export type StrengthLevel = 'weak' | 'fair' | 'strong' | 'exceptional';

export function calculateStrength(password: string): StrengthLevel {
  let R = 0;
  if (/[a-z]/.test(password)) R += 26;
  if (/[A-Z]/.test(password)) R += 26;
  if (/[0-9]/.test(password)) R += 10;
  if (/[^a-zA-Z0-9]/.test(password)) R += 32;
  if (R === 0) R = 26;
  const entropy = password.length * Math.log2(R);
  if (entropy < 40) return 'weak';
  if (entropy < 72) return 'fair';
  if (entropy < 128) return 'strong';
  return 'exceptional';
}

export interface PasswordVaultStrength {
  label: string;
  level: number;
  color: string;
  stroke: string;
}

export interface VaultStrengthParams {
  mode: 'random' | 'passphrase';
  wordCount: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  length: number;
  labels: { weak: string; fair: string; strong: string; exceptional: string };
}

export function calculateVaultStrength(params: VaultStrengthParams): PasswordVaultStrength {
  if (params.mode === 'passphrase') {
    if (params.wordCount <= 3) {
      return { label: params.labels.fair, level: 2, color: 'text-amber-600 dark:text-amber-400', stroke: 'text-amber-500' };
    }
    if (params.wordCount <= 4) {
      return { label: params.labels.strong, level: 3, color: 'text-emerald-600 dark:text-emerald-400', stroke: 'text-emerald-500' };
    }
    return { label: params.labels.exceptional, level: 4, color: 'text-[var(--accent,#f97316)]', stroke: 'text-[var(--accent,#f97316)]' };
  }

  let pool = 0;
  if (params.uppercase) pool += 26;
  if (params.lowercase) pool += 26;
  if (params.numbers) pool += 10;
  if (params.symbols) pool += 32;
  if (pool === 0) pool = 26;

  const entropy = params.length * Math.log2(pool);
  if (entropy < 40) {
    return { label: params.labels.weak, level: 1, color: 'text-red-600 dark:text-red-400', stroke: 'text-red-500' };
  }
  if (entropy < 65) {
    return { label: params.labels.fair, level: 2, color: 'text-amber-600 dark:text-amber-400', stroke: 'text-amber-500' };
  }
  if (entropy < 90) {
    return { label: params.labels.strong, level: 3, color: 'text-emerald-600 dark:text-emerald-400', stroke: 'text-emerald-500' };
  }
  return { label: params.labels.exceptional, level: 4, color: 'text-[var(--accent,#f97316)]', stroke: 'text-[var(--accent,#f97316)]' };
}

export function getTextSizeClass(length: number): string {
  if (length <= 14) return 'text-3xl sm:text-5xl md:text-6xl tracking-wider';
  if (length <= 24) return 'text-2xl sm:text-4xl md:text-5xl tracking-wide';
  if (length <= 36) return 'text-xl sm:text-3xl md:text-4xl tracking-normal';
  return 'text-lg sm:text-2xl md:text-3xl tracking-tight';
}

/** Calculate Shannon entropy in bits */
export function calculateEntropyBits(password: string): number {
  if (!password) return 0;
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;
  if (pool === 0) pool = 26;
  return Math.round(password.length * Math.log2(pool) * 10) / 10;
}

export interface CrackTimeEstimation {
  offlineFast: string;
  onlineThrottled: string;
}

/** Human-readable estimated time to crack */
export function estimateCrackTime(entropyBits: number, isFr = false): CrackTimeEstimation {
  const secondsOffline = Math.pow(2, entropyBits) / (2 * 1e11);
  const secondsOnline = Math.pow(2, entropyBits) / (2 * 100);

  return {
    offlineFast: formatDuration(secondsOffline, isFr),
    onlineThrottled: formatDuration(secondsOnline, isFr),
  };
}

function formatDuration(seconds: number, isFr: boolean): string {
  if (seconds < 1) return isFr ? 'Instantané' : 'Instant';
  if (seconds < 60) return isFr ? `${Math.round(seconds)} secondes` : `${Math.round(seconds)} seconds`;
  const minutes = seconds / 60;
  if (minutes < 60) return isFr ? `${Math.round(minutes)} minutes` : `${Math.round(minutes)} minutes`;
  const hours = minutes / 60;
  if (hours < 24) return isFr ? `${Math.round(hours)} heures` : `${Math.round(hours)} hours`;
  const days = hours / 24;
  if (days < 365) return isFr ? `${Math.round(days)} jours` : `${Math.round(days)} days`;
  const years = days / 365;
  if (years < 100) return isFr ? `${Math.round(years)} années` : `${Math.round(years)} years`;
  const centuries = years / 100;
  if (centuries < 10) return isFr ? `${Math.round(centuries)} siècles` : `${Math.round(centuries)} centuries`;
  return isFr ? 'Plusieurs millénaires' : 'Many millennia';
}

export interface PasswordValidationResult {
  isValid: boolean;
  error?: string;
}

export function validatePasswordGeneratorInput(
  input: {
    mode?: 'random' | 'passphrase';
    length?: number;
    wordCount?: number;
    uppercase?: boolean;
    lowercase?: boolean;
    numbers?: boolean;
    symbols?: boolean;
    pronounceable?: boolean;
  },
  isFr = false
): PasswordValidationResult {
  if (input.mode === 'passphrase') {
    const wc = input.wordCount ?? DEFAULT_PASSPHRASE_WORDS;
    if (wc < MIN_PASSPHRASE_WORDS || wc > MAX_PASSPHRASE_WORDS) {
      return {
        isValid: false,
        error: isFr
          ? `Le nombre de mots doit être compris entre ${MIN_PASSPHRASE_WORDS} et ${MAX_PASSPHRASE_WORDS}.`
          : `Word count must be between ${MIN_PASSPHRASE_WORDS} and ${MAX_PASSPHRASE_WORDS}.`,
      };
    }
    return { isValid: true };
  }

  const len = input.length ?? DEFAULT_PASSWORD_LENGTH;
  if (len < MIN_PASSWORD_LENGTH || len > MAX_PASSWORD_LENGTH) {
    return {
      isValid: false,
      error: isFr
        ? `La longueur du mot de passe doit être comprise entre ${MIN_PASSWORD_LENGTH} et ${MAX_PASSWORD_LENGTH}.`
        : `Password length must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH}.`,
    };
  }

  if (!input.pronounceable) {
    const hasUpper = input.uppercase ?? true;
    const hasLower = input.lowercase ?? true;
    const hasNum = input.numbers ?? true;
    const hasSym = input.symbols ?? true;
    if (!hasUpper && !hasLower && !hasNum && !hasSym) {
      return {
        isValid: false,
        error: isFr ? 'Au moins un jeu de caractères doit être activé.' : 'At least one character set must be enabled.',
      };
    }
  }

  return { isValid: true };
}

export function cleanErrorMessage(error: unknown, isFr = false): string {
  if (!error) return isFr ? 'Une erreur est survenue lors de la génération.' : 'An error occurred during password generation.';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return isFr ? 'Une erreur inconnue est survenue.' : 'An unknown error occurred.';
}
