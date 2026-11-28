/**
 * AI Text Scrubber & Watermark Cleaner
 * Removes invisible zero-width unicode characters and humanizes recognizable AI clichés.
 */

export const MAX_SCRUBBER_TEXT_CHARS = 100_000;
export const MAX_SCRUBBER_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_SCRUBBER_EXTENSIONS = [
  '.txt', '.md', '.markdown', '.json', '.csv', '.html', '.htm', '.log',
];

// Comprehensive zero-width and bidirectional control characters often used for watermarking
export const INVISIBLE_CHARS_REGEX =
  /[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD\u180E]/g;

export interface DetectedInvisible {
  index: number;
  codePoint: string;
  charName: string;
}

export interface ScrubInvisibleResult {
  cleanedText: string;
  count: number;
  detections: DetectedInvisible[];
}

const UNICODE_NAMES: Record<string, string> = {
  '200B': 'Zero Width Space',
  '200C': 'Zero Width Non-Joiner',
  '200D': 'Zero Width Joiner',
  '2060': 'Word Joiner',
  'FEFF': 'Zero Width No-Break Space (BOM)',
  '00AD': 'Soft Hyphen',
  '200E': 'Left-to-Right Mark',
  '200F': 'Right-to-Left Mark',
};

function getUnicodeName(hex: string): string {
  return UNICODE_NAMES[hex] ?? `Invisible Char U+${hex}`;
}

export function detectAndScrubInvisibles(text: string): ScrubInvisibleResult {
  const detections: DetectedInvisible[] = [];
  let match: RegExpExecArray | null;
  const regex = new RegExp(INVISIBLE_CHARS_REGEX.source, 'g');

  while ((match = regex.exec(text)) !== null) {
    const code = match[0].charCodeAt(0).toString(16).toUpperCase().padStart(4, '0');
    detections.push({
      index: match.index,
      codePoint: `U+${code}`,
      charName: getUnicodeName(code),
    });
  }

  const cleanedText = text.replace(INVISIBLE_CHARS_REGEX, '');
  return { cleanedText, count: detections.length, detections };
}

export interface ClichéReplacement {
  pattern: RegExp;
  phrase: string;
  alternatives: string[];
}

export const AI_PATTERNS: ClichéReplacement[] = [
  // French Clichés
  { pattern: /\ben conclusion\b/gi, phrase: 'en conclusion', alternatives: ['pour résumer', 'en somme', 'au final'] },
  { pattern: /\bil est important de noter que\b/gi, phrase: 'il est important de noter que', alternatives: ['notons que', 'il convient de relever que', ''] },
  { pattern: /\bforce est de constater que\b/gi, phrase: 'force est de constater que', alternatives: ['on constate que', 'il apparaît que'] },
  { pattern: /\bde surcroît\b/gi, phrase: 'de surcroît', alternatives: ['aussi', 'de plus', 'également'] },
  { pattern: /\bil convient de souligner que\b/gi, phrase: 'il convient de souligner que', alternatives: ['soulignons que', 'remarquons que'] },
  { pattern: /\btémoigne de\b/gi, phrase: 'témoigne de', alternatives: ['montre', 'illustre'] },
  { pattern: /\bdans un monde en constante évolution\b/gi, phrase: 'dans un monde en constante évolution', alternatives: ['aujourd’hui', 'de nos jours'] },

  // English Clichés
  { pattern: /\bin conclusion\b/gi, phrase: 'in conclusion', alternatives: ['to sum up', 'overall', 'ultimately'] },
  { pattern: /\bit is important to note that\b/gi, phrase: 'it is important to note that', alternatives: ['note that', 'worth mentioning,'] },
  { pattern: /\bfurthermore\b/gi, phrase: 'furthermore', alternatives: ['also', 'additionally', 'beyond this'] },
  { pattern: /\bin summary\b/gi, phrase: 'in summary', alternatives: ['in short', 'to recap'] },
  { pattern: /\bit is worth noting that\b/gi, phrase: 'it is worth noting that', alternatives: ['note that', 'importantly,'] },
  { pattern: /\bas previously mentioned\b/gi, phrase: 'as previously mentioned', alternatives: ['as noted', 'as seen earlier'] },
  { pattern: /\bin today's fast-paced world\b/gi, phrase: "in today's fast-paced world", alternatives: ['today', 'currently'] },
  { pattern: /\bdelve into\b/gi, phrase: 'delve into', alternatives: ['explore', 'examine', 'look into'] },
  { pattern: /\btapestry of\b/gi, phrase: 'tapestry of', alternatives: ['blend of', 'mix of', 'range of'] },
  { pattern: /\btestament to\b/gi, phrase: 'testament to', alternatives: ['proof of', 'sign of', 'demonstrates'] },
];

export interface ScrubStylisticResult {
  cleanedText: string;
  replacedCount: number;
  replacedPhrases: string[];
}

export function scrubStylisticPatterns(text: string): ScrubStylisticResult {
  let cleaned = text;
  let replacedCount = 0;
  const replacedPhrases: string[] = [];

  for (const item of AI_PATTERNS) {
    if (item.pattern.test(cleaned)) {
      item.pattern.lastIndex = 0;
      cleaned = cleaned.replace(item.pattern, (match) => {
        replacedCount++;
        replacedPhrases.push(match);
        const isCapitalized = match.charAt(0) !== match.charAt(0).toLowerCase();
        const alt = item.alternatives[Math.floor(Math.random() * item.alternatives.length)];
        if (!alt) return '';
        return isCapitalized ? alt.charAt(0).toUpperCase() + alt.slice(1) : alt.toLowerCase();
      });
    }
  }

  cleaned = cleaned.replace(/[ \t]{2,}/g, ' ');
  return { cleanedText: cleaned, replacedCount, replacedPhrases: Array.from(new Set(replacedPhrases)) };
}

export function scrubWhitespace(text: string): { cleanedText: string; count: number } {
  const originalLen = text.length;
  const cleaned = text
    .replace(/[\u2000-\u200A]/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ \t]{2,}/g, ' ').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
  return { cleanedText: cleaned, count: Math.max(0, originalLen - cleaned.length) };
}

export function scrubEmDashes(text: string): { cleanedText: string; count: number } {
  const emDashRegex = /[—–―]/g;
  const matches = text.match(emDashRegex);
  const count = matches ? matches.length : 0;
  if (count === 0) return { cleanedText: text, count: 0 };

  let cleaned = text;
  cleaned = cleaned.replace(/^([ \t]*)[—–―]\s*/gm, '$1- ');
  cleaned = cleaned.replace(/(\S)[ \t]*[—–―][ \t]*([^—–―\n]+?)[ \t]*[—–―][ \t]*(\S)/g, '$1, $2, $3');
  cleaned = cleaned.replace(/([A-Za-z0-9à-ÿÀ-Ý])[ \t]*[—–―][ \t]*([a-zà-ÿ])/g, '$1, $2');
  cleaned = cleaned.replace(/[ \t]*[—–―][ \t]*/g, ' - ');

  return { cleanedText: cleaned, count };
}

export function scrubAiSymbolsAndQuotes(text: string): { cleanedText: string; count: number } {
  let count = 0;
  let cleaned = text;

  cleaned = cleaned.replace(/^([ \t]*)[✦✧❖➢➤►●■◆★✪][ \t]*/gm, (match, indent) => {
    count++;
    return `${indent}- `;
  });

  cleaned = cleaned.replace(/[✦✧❖➢➤►●■◆★✪]/g, () => {
    count++;
    return '';
  });

  cleaned = cleaned.replace(/[“”]/g, () => {
    count++;
    return '"';
  });
  cleaned = cleaned.replace(/[‘’]/g, () => {
    count++;
    return "'";
  });

  return { cleanedText: cleaned, count };
}

export interface TextAnalysis {
  wordCount: number;
  charCount: number;
  invisiblesCount: number;
  invisiblesDetections: DetectedInvisible[];
  emDashesCount: number;
  stylisticCount: number;
  stylisticMatches: string[];
  symbolsCount: number;
}

export function analyzeText(text: string): TextAnalysis {
  if (!text) {
    return {
      wordCount: 0,
      charCount: 0,
      invisiblesCount: 0,
      invisiblesDetections: [],
      emDashesCount: 0,
      stylisticCount: 0,
      stylisticMatches: [],
      symbolsCount: 0,
    };
  }

  const invRes = detectAndScrubInvisibles(text);
  const emMatches = text.match(/[—–―]/g);
  const symMatches = text.match(/[✦✧❖➢➤►●■◆★✪“”‘’]/g);

  let stylisticCount = 0;
  const stylisticMatches: string[] = [];
  for (const item of AI_PATTERNS) {
    const matches = text.match(new RegExp(item.pattern.source, 'gi'));
    if (matches) {
      stylisticCount += matches.length;
      stylisticMatches.push(item.phrase);
    }
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return {
    wordCount: words,
    charCount: text.length,
    invisiblesCount: invRes.count,
    invisiblesDetections: invRes.detections,
    emDashesCount: emMatches ? emMatches.length : 0,
    stylisticCount,
    stylisticMatches: Array.from(new Set(stylisticMatches)),
    symbolsCount: symMatches ? symMatches.length : 0,
  };
}

export function validateScrubberInput(
  input: string | File,
  isFr: boolean
): { isValid: boolean; error?: string } {
  if (typeof input === 'string') {
    if (!input.trim()) {
      return {
        isValid: false,
        error: isFr ? 'Le texte source est vide.' : 'Source text is empty.',
      };
    }
    if (input.length > MAX_SCRUBBER_TEXT_CHARS) {
      return {
        isValid: false,
        error: isFr
          ? 'Le texte dépasse la limite autorisée de 100 000 caractères.'
          : 'Text exceeds maximum limit of 100,000 characters.',
      };
    }
    return { isValid: true };
  }

  if (input instanceof File) {
    if (input.size > MAX_SCRUBBER_FILE_BYTES) {
      return {
        isValid: false,
        error: isFr ? 'Fichier trop volumineux (max 5 Mo).' : 'File too large (max 5MB).',
      };
    }
    const ext = '.' + (input.name.split('.').pop() ?? '').toLowerCase();
    const isAllowed = ALLOWED_SCRUBBER_EXTENSIONS.includes(ext) || input.type.startsWith('text/');
    if (!isAllowed) {
      return {
        isValid: false,
        error: isFr ? 'Format de fichier non pris en charge.' : 'Unsupported file format.',
      };
    }
    return { isValid: true };
  }

  return { isValid: false, error: isFr ? 'Entrée invalide.' : 'Invalid input.' };
}

export function cleanErrorMessage(err: unknown, isFr: boolean): string {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return isFr ? 'Opération de nettoyage annulée.' : 'Scrubbing operation cancelled.';
  }
  const rawMsg = err instanceof Error ? err.message : String(err ?? '');
  if (/PAYLOAD_TOO_LARGE|100[, ]?000/i.test(rawMsg)) {
    return isFr
      ? 'Le texte dépasse la limite maximale de 100 000 caractères.'
      : 'Text exceeds maximum limit of 100,000 characters.';
  }
  if (/\/(home|tmp|usr|var|etc)\//i.test(rawMsg) || /api-server/i.test(rawMsg)) {
    return isFr
      ? 'Une erreur interne est survenue lors du nettoyage.'
      : 'An internal error occurred during text scrubbing.';
  }
  const sanitized = rawMsg.replace(/\s*\(?(?:at\s+[^\n]+|\/[^\s:]+:\d+:\d+)\)?/g, '').trim();
  return isFr
    ? `Erreur de nettoyage du texte : ${sanitized}`
    : `Text scrubbing error: ${sanitized}`;
}

export const SAMPLE_AI_TEXT_FR = `Dans un monde en constante évolution, l'intelligence artificielle — souvent présentée comme une révolution sans précédent — transforme la création de contenu.\u200B De surcroît, force est de constater que ces technologies redéfinissent nos méthodes de travail — ouvrant la voie à une nouvelle ère.\uFEFF

✦ Première étape : automatisation des tâches redondantes
✦ Seconde étape : intégration des flux “cognitifs”

En conclusion, il convient de souligner que l'adoption de ces outils témoigne de notre capacité d'adaptation.`;

export const SAMPLE_AI_TEXT_EN = `In today's fast-paced world, artificial intelligence — often hailed as a transformative milestone — is redefining communication.\u200B Furthermore, as previously mentioned, this transition delves into unprecedented efficiency — reshaping creative workflows.\uFEFF

✦ Key priority: streamlined document pipelines
✦ Core advantage: elimination of “invisible” tracking markers

In conclusion, this progress stands as a testament to human innovation.`;
