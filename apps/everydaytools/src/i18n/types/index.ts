import type { TranslationsPart1 } from './part-1';
import type { TranslationsPart2 } from './part-2';
import type { TranslationsPart3 } from './part-3';
import type { TranslationsPart4 } from './part-4';
import type { TranslationsPart5 } from './part-5';
import type { TranslationsPart6 } from './part-6';

export type Locale = "EN" | "FR";

export type Translations = TranslationsPart1 &
  TranslationsPart2 &
  TranslationsPart3 &
  TranslationsPart4 &
  TranslationsPart5 &
  TranslationsPart6;
