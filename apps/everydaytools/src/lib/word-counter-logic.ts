/**
 * Comprehensive Word & Text Analysis Logic
 */

export interface KeywordFrequency {
  word: string;
  count: number;
  percentage: number;
}

export interface DetailedTextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeSec: number;
  speakingTimeSec: number;
  avgWordLength: number;
  topKeywords: KeywordFrequency[];
}

const COMMON_STOP_WORDS = new Set([
  // French
  'le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'en', 'dans', 'que', 'qui', 'pour',
  'pas', 'sur', 'ce', 'cette', 'ces', 'par', 'avec', 'est', 'sont', 'aux', 'au', 'ne', 'se', 'il',
  'elle', 'ils', 'elles', 'on', 'mais', 'ou', 'donc', 'or', 'ni', 'car', 'mon', 'ton', 'son',
  // English
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with',
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out',
]);

export const EMPTY_TEXT_STATS: DetailedTextStats = {
  words: 0,
  characters: 0,
  charactersNoSpaces: 0,
  sentences: 0,
  paragraphs: 0,
  lines: 0,
  readingTimeSec: 0,
  speakingTimeSec: 0,
  avgWordLength: 0,
  topKeywords: [],
};

/**
 * Advanced multi-script word segmenter.
 * Uses ECMA-402 Intl.Segmenter for complex/CJK scripts (Han, Hiragana, Katakana, Hangul, Thai)
 * with robust whitespace fallback for standard spaced scripts.
 */
export function extractWords(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const hasCjkOrNonSpaced =
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}]/u.test(
      trimmed
    );

  if (
    hasCjkOrNonSpaced &&
    typeof Intl !== 'undefined' &&
    typeof (Intl as unknown as { Segmenter?: new (loc?: string, opt?: { granularity: string }) => { segment: (t: string) => Iterable<{ segment: string; isWordLike: boolean }> } }).Segmenter === 'function'
  ) {
    try {
      const segmenter = new (Intl as any).Segmenter(undefined, { granularity: 'word' });
      const words: string[] = [];
      for (const segment of segmenter.segment(trimmed)) {
        if (segment.isWordLike) {
          words.push(segment.segment);
        }
      }
      if (words.length > 0) return words;
    } catch {
      // Fallback to regex below
    }
  }

  return trimmed.split(/\s+/).filter(Boolean);
}

export function analyzeText(text: string): DetailedTextStats {
  const trimmed = text.trim();
  if (!trimmed) {
    return EMPTY_TEXT_STATS;
  }

  const rawWords = extractWords(text);
  const words = rawWords.length;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const lines = text.split('\n').length;
  const sentences = trimmed.split(/[.!?。！？\u3002\uFF01\uFF1F]+/).filter((s) => s.trim().length > 0).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;

  // Reading ~220 WPM, Speaking ~130 WPM
  const readingTimeSec = Math.ceil((words / 220) * 60);
  const speakingTimeSec = Math.ceil((words / 130) * 60);
  const avgWordLength = words > 0 ? parseFloat((charactersNoSpaces / words).toFixed(1)) : 0;

  // Keyword density
  const wordFreqMap = new Map<string, number>();
  for (const raw of rawWords) {
    const clean = raw.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    if (clean.length >= 3 && !COMMON_STOP_WORDS.has(clean)) {
      wordFreqMap.set(clean, (wordFreqMap.get(clean) || 0) + 1);
    }
  }

  const sortedKeywords = Array.from(wordFreqMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({
      word,
      count,
      percentage: parseFloat(((count / words) * 100).toFixed(1)),
    }));

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    readingTimeSec,
    speakingTimeSec,
    avgWordLength,
    topKeywords: sortedKeywords,
  };
}

export function transformTextCase(
  text: string,
  mode: 'upper' | 'lower' | 'title' | 'sentence' | 'slug' | 'camel' | 'snake' | 'kebab'
): string {
  switch (mode) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'title':
      return text.replace(/\b\w/g, (c) => c.toUpperCase());
    case 'sentence':
      return text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
    case 'slug':
    case 'kebab':
      return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    case 'snake':
      return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
    case 'camel': {
      const words = text
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_\-]+/g, ' ')
        .trim()
        .split(/\s+/);
      return words
        .map((w, idx) =>
          idx === 0
            ? w.toLowerCase()
            : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join('');
    }
    default:
      return text;
  }
}

export const MAX_WORD_COUNTER_FILE_BYTES = 50 * 1024 * 1024; // 50MB ceiling for uploaded text files
export const MAX_WORD_COUNTER_TEXT_CHARS = 50 * 1024 * 1024; // 50M characters ceiling

export function validateWordCounterInput(
  input: string | File,
  isFr: boolean
): { isValid: boolean; error?: string } {
  if (typeof input === 'object' && input !== null && 'size' in input) {
    const file = input as File;
    if (file.size === 0) {
      return {
        isValid: false,
        error: isFr
          ? 'Le fichier sélectionné est vide (0 octet).'
          : 'The selected file is empty (0 bytes).',
      };
    }
    if (file.size > MAX_WORD_COUNTER_FILE_BYTES) {
      return {
        isValid: false,
        error: isFr
          ? 'Le fichier est trop volumineux. Limite maximale : 50 Mo.'
          : 'File is too large. Maximum limit: 50MB.',
      };
    }
    return { isValid: true };
  }

  if (typeof input === 'string' || (typeof input === 'object' && input !== null && 'length' in input)) {
    const len = typeof input === 'string' ? input.length : (input as any).length;
    if (len > MAX_WORD_COUNTER_TEXT_CHARS) {
      return {
        isValid: false,
        error: isFr
          ? 'Le texte est trop volumineux pour l’analyse in-browser (> 50M caractères).'
          : 'Text is too large for in-browser analysis (> 50M characters).',
      };
    }
  }

  return { isValid: true };
}

export function cleanErrorMessage(err: unknown, isFr: boolean): string {
  let msg = 'Unknown error';
  if (err instanceof Error) {
    msg = err.message;
  } else if (typeof err === 'string') {
    msg = err;
  }

  // Strip system path details
  msg = msg.replace(/\/home\/[^\s:]+/g, '[file]');
  msg = msg.replace(/\/tmp\/[^\s:]+/g, '[file]');
  msg = msg.replace(/api-server[^\s:]*/g, '[server]');

  return isFr ? `Erreur : ${msg}` : `Error: ${msg}`;
}
