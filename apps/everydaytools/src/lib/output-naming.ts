/**
 * Standardized Output File Naming Engine for EverydayTools.
 * Strictly adheres to:
 * 1. Simple conversions: preserves base name and updates extension.
 * 2. Transformations: [sanitized-base]-[technical-action].[ext] (kebab-case, dash separator).
 * 3. Normalizes accents, strips unsafe filesystem characters, collapses dashes.
 */

export type OutputAction =
  | 'compressed'
  | 'merged'
  | 'split'
  | 'rotated'
  | 'cropped'
  | 'resized'
  | 'protected'
  | 'unlocked'
  | 'watermarked'
  | 'numbered'
  | 'no-bg'
  | 'cleaned'
  | 'repaired'
  | 'ocr'
  | 'metadata'
  | 'reordered';

export interface TransformedNamingOptions {
  extension?: string;
  pageRange?: string | number;
  suffix?: string;
}

/**
 * Strips extension, accents, illegal filesystem chars, and normalizes separators to dashes.
 */
export function sanitizeBaseName(filename: string, fallback = 'document'): string {
  if (!filename || typeof filename !== 'string') return fallback;

  // Strip extension if present
  const lastDotIndex = filename.lastIndexOf('.');
  let rawBase = filename;
  if (lastDotIndex > 0) {
    rawBase = filename.slice(0, lastDotIndex);
  } else if (lastDotIndex === 0) {
    rawBase = '';
  }

  // Normalize accents & diacritics (NFD decomposition)
  const decomposed = rawBase.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Replace invalid filesystem chars, punctuation, spaces, and underscores with dashes
  const sanitized = decomposed
    .replace(/[^\w.-]+/g, '-')
    .replace(/_+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '');

  // If there are no valid alphanumeric characters left, return fallback
  if (sanitized.replace(/[.-]/g, '').length === 0) {
    return fallback;
  }

  return sanitized;
}

/**
 * Cleanly normalizes an extension string (strips leading dot, lowercases).
 */
export function normalizeExtension(ext: string, fallback = 'bin'): string {
  if (!ext || typeof ext !== 'string') return fallback;
  const clean = ext.startsWith('.') ? ext.slice(1) : ext;
  const lastDot = clean.lastIndexOf('.');
  const candidate = (lastDot >= 0 ? clean.slice(lastDot + 1) : clean).toLowerCase().trim();
  return candidate.length > 0 ? candidate : fallback;
}

/**
 * Extracts the file extension from a filename.
 * If the filename has no dot or extension, returns the fallback.
 */
export function extractExtension(filename: string, fallback = 'bin'): string {
  if (!filename || typeof filename !== 'string') return fallback;
  const lastDot = filename.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === filename.length - 1) return fallback;
  return filename.slice(lastDot + 1).toLowerCase().trim() || fallback;
}

/**
 * Formats a converted file name: preserves sanitized base name and swaps extension.
 * E.g.: "Mon Rapport.docx" -> "Mon-Rapport.pdf"
 */
export function formatConvertedFilename(originalFilename: string, targetExtension: string): string {
  const base = sanitizeBaseName(originalFilename);
  const ext = normalizeExtension(targetExtension);
  return `${base}.${ext}`;
}

/**
 * Formats a transformed file name: appends technical English action suffix with dash separator.
 * E.g.: "contrat.pdf" -> "contrat-compressed.pdf"
 */
export function formatTransformedFilename(
  originalFilename: string,
  action: OutputAction,
  options?: TransformedNamingOptions
): string {
  const base = sanitizeBaseName(originalFilename);
  const ext = options?.extension
    ? normalizeExtension(options.extension)
    : extractExtension(originalFilename, 'bin');

  if (action === 'split' && options?.pageRange) {
    const rangeStr = String(options.pageRange).trim();
    const prefix = rangeStr.includes('-') || rangeStr.includes(',') ? 'pages' : 'page';
    return `${base}-${prefix}-${rangeStr}.${ext}`;
  }

  const customSuffix = options?.suffix ? `-${options.suffix}` : '';
  return `${base}-${action}${customSuffix}.${ext}`;
}

/**
 * Formats batch ZIP archive names.
 */
export function formatBatchZipFilename(baseName = 'archive', action?: string): string {
  const base = sanitizeBaseName(baseName);
  return action ? `${base}-${action}.zip` : `${base}.zip`;
}
