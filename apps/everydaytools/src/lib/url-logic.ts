/**
 * URL Encoding, Decoding, and Structural Query Parameter Parsing Logic
 */

export type UrlEncodeMode = 'component' | 'full' | 'form';

export interface ParsedUrlDetails {
  isValid: boolean;
  protocol?: string;
  host?: string;
  pathname?: string;
  hash?: string;
  params: Array<{ key: string; value: string }>;
  error?: string;
}

export type UrlDetails = ParsedUrlDetails;

export function encodeUrl(input: string, mode: UrlEncodeMode = 'component'): string {
  if (!input) return '';

  switch (mode) {
    case 'component':
      return encodeURIComponent(input);
    case 'full':
      return encodeURI(input);
    case 'form':
      // standard application/x-www-form-urlencoded replaces spaces with +
      return encodeURIComponent(input).replace(/%20/g, '+');
  }
}

/**
 * Decode a URL string using decodeURIComponent.
 * Normalizes '+' to '%20' for standard application/x-www-form-urlencoded & query parameter compatibility.
 */
export function decodeUrl(input: string): string {
  if (!input) return '';
  // Normalize + back to %20 if form-encoded
  const normalized = input.replace(/\+/g, '%20');
  return decodeURIComponent(normalized);
}

export function parseUrlDetails(input: string): ParsedUrlDetails {
  const trimmed = input.trim();
  if (!trimmed) {
    return { isValid: false, params: [] };
  }

  try {
    // Handle URLs without explicit protocol by prefixing https://
    const targetUrl = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(targetUrl);
    const params: Array<{ key: string; value: string }> = [];

    parsed.searchParams.forEach((value, key) => {
      params.push({ key, value });
    });

    return {
      isValid: true,
      protocol: parsed.protocol,
      host: parsed.host,
      pathname: parsed.pathname,
      hash: parsed.hash,
      params,
    };
  } catch {
    return {
      isValid: false,
      params: [],
      error: 'URL non valide ou format incorrect',
    };
  }
}

/**
 * Process encoding line-by-line (default true for batch/multi-line inputs)
 */
export function encodeUrlLines(
  input: string,
  mode: UrlEncodeMode = 'component',
  multiline: boolean = true
): string {
  if (!input) return '';
  if (!multiline) return encodeUrl(input, mode);
  return input
    .split('\n')
    .map((line) => (line ? encodeUrl(line, mode) : ''))
    .join('\n');
}

/**
 * Process decoding line-by-line (default true for batch/multi-line inputs)
 */
export function decodeUrlLines(input: string, multiline: boolean = true): string {
  if (!input) return '';
  if (!multiline) return decodeUrl(input);
  return input
    .split('\n')
    .map((line) => {
      if (!line) return '';
      try {
        return decodeUrl(line);
      } catch {
        return line;
      }
    })
    .join('\n');
}

/**
 * Remove an individual query parameter from a URL string
 * Handles both plain URLs and percent-encoded URLs transparently.
 */
export function removeQueryParam(input: string, keyToRemove: string): string {
  const trimmed = input.trim();
  if (!trimmed || !keyToRemove) return input;

  const isEncoded =
    !trimmed.includes('://') &&
    (trimmed.toLowerCase().includes('%3a') || trimmed.toLowerCase().includes('%2f'));
  const decoded = isEncoded ? decodeUrl(trimmed) : trimmed;

  try {
    const hasProtocol = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//i.test(decoded);
    const targetUrl = hasProtocol ? decoded : `https://${decoded}`;
    const parsed = new URL(targetUrl);

    parsed.searchParams.delete(keyToRemove);

    const result = parsed.toString();
    const cleanedDecoded = hasProtocol
      ? result
      : result.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//i, '');
    return isEncoded ? encodeUrl(cleanedDecoded, 'component') : cleanedDecoded;
  } catch {
    return input;
  }
}

export const MAX_URL_FILE_BYTES = 50 * 1024 * 1024; // 50MB ceiling for uploaded URL/txt files
export const MAX_URL_TEXT_CHARS = 50 * 1024 * 1024; // 50M chars ceiling for batch processing

export function validateUrlInput(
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
    if (file.size > MAX_URL_FILE_BYTES) {
      return {
        isValid: false,
        error: isFr
          ? 'Le fichier est trop volumineux. Limite maximale : 50 Mo.'
          : 'File is too large. Maximum limit: 50MB.',
      };
    }
    return { isValid: true };
  }

  if (typeof input === 'string') {
    if (input.length > MAX_URL_TEXT_CHARS) {
      return {
        isValid: false,
        error: isFr
          ? 'Le texte est trop volumineux pour le traitement in-browser (> 50M caractères).'
          : 'Text is too large for in-browser processing (> 50M characters).',
      };
    }
  }

  return { isValid: true };
}

export function cleanErrorMessage(err: unknown, isFr: boolean): string {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return isFr ? 'Opération URL annulée.' : 'URL operation cancelled.';
  }

  const rawMsg = err instanceof Error ? err.message : String(err ?? '');

  if (/URI malformed|malformée|invalid character/i.test(rawMsg)) {
    return isFr
      ? 'Séquence d’échappement URI non valide ou malformée.'
      : 'Invalid or malformed URI escape sequence.';
  }

  if (/allocation failed|out of memory|RangeError|string length/i.test(rawMsg)) {
    return isFr
      ? 'Données trop volumineuses pour la mémoire vive du navigateur.'
      : 'Data too large for browser memory.';
  }

  if (/EMPTY_FILE|vide/i.test(rawMsg)) {
    return isFr ? 'Le fichier est vide (0 octet).' : 'The file is empty (0 bytes).';
  }

  if (/PAYLOAD_TOO_LARGE|50\s*(?:Mo|MB)/i.test(rawMsg)) {
    return isFr
      ? 'Entrée trop volumineuse (max 50 Mo).'
      : 'Input too large (max 50MB).';
  }

  if (
    /\/(home|tmp|usr|var|etc|Users|app|opt)\/|[a-zA-Z]:\\/i.test(rawMsg) ||
    /api-server/i.test(rawMsg)
  ) {
    return isFr
      ? 'Une erreur interne est survenue lors du traitement URL.'
      : 'An internal error occurred during URL processing.';
  }

  const sanitized = rawMsg.replace(/\s*\(?(?:at\s+[^\n]+|\/[^\s:]+:\d+:\d+)\)?/g, '').trim();
  return isFr ? `Erreur : ${sanitized}` : `Error: ${sanitized}`;
}


