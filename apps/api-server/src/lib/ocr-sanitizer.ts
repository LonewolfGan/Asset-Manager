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

  if (!VALID_LETTER_REGEX.test(clean)) {
    return true;
  }

  const words = clean.split(/\s+/).filter(Boolean);

  // If there are very few words (<= 2) and all of them are short micro-tokens (<= 2 chars)
  // this is almost certainly a geometric misread (e.g. circle = O, line = I, junction = TT)
  if (words.length <= 2 && words.every((w) => w.length <= 2)) {
    return true;
  }

  // Count words with at least 3 consecutive valid letters or recognizable patterns
  const realWords = words.filter((w) => {
    const letters = w.match(/[\p{L}]/gu);
    return letters && letters.length >= 3;
  });

  // If there are no words with at least 3 letters and the entire text is short
  if (realWords.length === 0 && clean.length < 25) {
    return true;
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
