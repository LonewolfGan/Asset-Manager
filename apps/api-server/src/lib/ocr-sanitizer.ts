export interface OcrWordInfo {
  text: string;
  confidence: number;
}

export interface SanitizeOcrOptions {
  minWordConfidence?: number;
  minOverallConfidence?: number;
}

const VALID_LETTER_REGEX = /[\p{L}\p{N}]/u;
const LOGO_NOISE_LINE_REGEX = /^[\s\p{P}\p{S}~|°•_—–\-\+=/\\()[\]{}<>]+$/u;
const ISOLATED_LOGO_ARTIFACT_REGEX = /(?:^|\s)(?:\(&\)\s*\||\([^\p{L}\p{N}\s]*\)|\b[|~°_]\b|\|\s*\|\s*)(?=\s|$)/gu;

export function isDiagramOrEmptyNoise(text: string): boolean {
  if (!text || !text.trim()) {
    return true;
  }

  const clean = text.trim();

  // If there are zero letters in any language
  if (!VALID_LETTER_REGEX.test(clean)) {
    return true;
  }

  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return true;
  }

  // Single word case: an isolated 1-2 char crumb (like 'a', 'D', 'yy') is almost always an edge/noise
  if (words.length === 1) {
    const letters = (words[0].match(/[\p{L}]/gu) || []).length;
    if (letters < 3) return true;
    return false;
  }

  // Count words by letter length
  const wordsWith3Plus = words.filter((w) => (w.match(/[\p{L}]/gu) || []).length >= 3);
  const wordsWith4Plus = words.filter((w) => (w.match(/[\p{L}]/gu) || []).length >= 4);
  const microTokens = words.filter((w) => (w.match(/[\p{L}\p{N}]/gu) || []).length <= 2);

  // If there are ZERO words with 4+ letters
  if (wordsWith4Plus.length === 0) {
    // If >= 3 words and at most one 3-letter word, this is fragmented edge noise (e.g. 'yy 2 po dl')
    if (words.length >= 3 && wordsWith3Plus.length <= 1) {
      return true;
    }
    // If no words have 3+ letters
    if (wordsWith3Plus.length === 0) {
      return true;
    }
  }

  // High proportion of micro-tokens (<= 2 characters):
  // When >= 70% of tokens in a multi-token text are micro-crumbs
  if (words.length >= 4 && microTokens.length / words.length >= 0.7) {
    if (wordsWith4Plus.length <= 1) {
      return true;
    }
  }

  // Average word length check: natural human language has avg length >= 3.0
  const totalLetters = words.reduce((acc, w) => acc + (w.match(/[\p{L}]/gu) || []).length, 0);
  const avgLetters = totalLetters / words.length;
  if (words.length >= 4 && avgLetters < 2.2) {
    return true;
  }

  // Vertical line scattering: many lines with very few chars per line (classic 3D shape hallucination)
  const lines = clean.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length >= 4) {
    const avgCharsPerLine = clean.length / lines.length;
    if (avgCharsPerLine < 5 && wordsWith4Plus.length <= 1) {
      return true;
    }
  }

  return false;
}

export function sanitizeRawOcrText(rawText: string): string {
  if (!rawText || isDiagramOrEmptyNoise(rawText)) {
    return "";
  }

  const rawLines = rawText.split(/\r?\n/);
  const cleanedLines: string[] = [];

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (LOGO_NOISE_LINE_REGEX.test(trimmed)) {
      continue;
    }

    const sanitizedLine = trimmed
      .replace(ISOLATED_LOGO_ARTIFACT_REGEX, " ")
      .replace(/^[A-Z]{2,5}\s+(?=[\u0600-\u06FF]{3,})/u, "")
      .replace(/^[\u0600-\u06FF]{1,2}\s+(?=[A-ZÀ-ÖØ-ß]{2,})/u, "")
      .replace(/^[\s|~°_—–\-=]+/g, "")
      .replace(/[\s|~°_—–\-=]+$/g, "")
      .trim();

    if (sanitizedLine && !LOGO_NOISE_LINE_REGEX.test(sanitizedLine)) {
      cleanedLines.push(sanitizedLine);
    }
  }

  const finalOutput = cleanedLines.join("\n").trim();
  if (isDiagramOrEmptyNoise(finalOutput)) {
    return "";
  }

  return finalOutput;
}

export function sanitizeOcrWords(
  words: OcrWordInfo[],
  options: SanitizeOcrOptions = {}
): string {
  if (!words || words.length === 0) {
    return "";
  }

  const minWordConf = options.minWordConfidence ?? 55;

  const validWords = words.filter((w) => {
    const text = w.text?.trim();
    if (!text) return false;
    if (text.length === 1 && !VALID_LETTER_REGEX.test(text)) return false;
    return w.confidence >= minWordConf;
  });

  if (validWords.length === 0) {
    return "";
  }

  const reconstructed = validWords.map((w) => w.text.trim()).join(" ");
  return sanitizeRawOcrText(reconstructed);
}
