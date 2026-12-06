import type { Locale, Translations } from './types';
import { EN } from './locales/en';
import { FR } from './locales/fr';

export type { Locale, Translations };

export const TRANSLATIONS: Record<Locale, Translations> = { EN, FR };
