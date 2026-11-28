const STORAGE_KEY = 'et_consent';
const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export interface ConsentChoices {
  analytics: boolean;
  ts: number;
}

export function getConsent(): ConsentChoices | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentChoices;
    if (Date.now() - parsed.ts > ONE_YEAR_MS) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setConsent(analytics: boolean = true): void {
  const choices: ConsentChoices = { analytics, ts: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(choices));
  window.dispatchEvent(new CustomEvent<ConsentChoices>('et:consent', { detail: choices }));
}

export function hasConsent(): boolean {
  return getConsent() !== null;
}

export function resetConsent(): void {
  localStorage.removeItem(STORAGE_KEY);
}
