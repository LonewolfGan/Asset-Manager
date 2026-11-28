import { describe, it, expect } from 'vitest';
import {
  encodeUrl,
  decodeUrl,
  parseUrlDetails,
  encodeUrlLines,
  decodeUrlLines,
  removeQueryParam,
  validateUrlInput,
  cleanErrorMessage,
  MAX_URL_FILE_BYTES,
  MAX_URL_TEXT_CHARS,
} from '../../../src/lib/url-logic';

describe('url-logic', () => {
  it('encodes component preserving or encoding characters properly', () => {
    const raw = 'name=Alexandre Martin&role=dev/ops';
    expect(encodeUrl(raw, 'component')).toBe('name%3DAlexandre%20Martin%26role%3Ddev%2Fops');
    expect(encodeUrl(raw, 'full')).toBe('name=Alexandre%20Martin&role=dev/ops');
    expect(encodeUrl(raw, 'form')).toBe('name%3DAlexandre+Martin%26role%3Ddev%2Fops');
  });

  it('decodes percent-encoded and plus-encoded URLs', () => {
    expect(decodeUrl('hello%20world%21')).toBe('hello world!');
    expect(decodeUrl('hello+world%21')).toBe('hello world!');
  });

  it('parses URL components and query parameters accurately', () => {
    const url = 'https://everydaytools.app/tools/search?q=pdf+converter&lang=fr&page=2#results';
    const res = parseUrlDetails(url);

    expect(res.isValid).toBe(true);
    expect(res.protocol).toBe('https:');
    expect(res.host).toBe('everydaytools.app');
    expect(res.pathname).toBe('/tools/search');
    expect(res.hash).toBe('#results');
    expect(res.params).toHaveLength(3);
    expect(res.params[0]).toEqual({ key: 'q', value: 'pdf converter' });
    expect(res.params[1]).toEqual({ key: 'lang', value: 'fr' });
    expect(res.params[2]).toEqual({ key: 'page', value: '2' });
  });

  it('processes multiline input line-by-line seamlessly', () => {
    const lines = 'https://example.com/a?q=café\nhttps://example.com/b?q=thé';
    const encoded = encodeUrlLines(lines, 'component');
    const decoded = decodeUrlLines(encoded);
    expect(decoded).toBe(lines);
  });

  it('removes an individual query parameter from a URL', () => {
    const url = 'https://example.com/list?page=1&sort=desc&limit=20';
    const updated = removeQueryParam(url, 'sort');
    expect(updated).toBe('https://example.com/list?page=1&limit=20');
  });

  it('validates normal text and file input within boundaries', () => {
    expect(validateUrlInput('https://example.com', true).isValid).toBe(true);
    const mockFile = new File(['https://example.com'], 'urls.txt', { type: 'text/plain' });
    expect(validateUrlInput(mockFile, true).isValid).toBe(true);
  });

  it('rejects empty 0-byte file with bilingual error', () => {
    const emptyFile = new File([], 'empty.txt', { type: 'text/plain' });
    const resFr = validateUrlInput(emptyFile, true);
    expect(resFr.isValid).toBe(false);
    expect(resFr.error).toContain('0 octet');

    const resEn = validateUrlInput(emptyFile, false);
    expect(resEn.isValid).toBe(false);
    expect(resEn.error).toContain('0 bytes');
  });

  it('rejects file exceeding MAX_URL_FILE_BYTES (50MB)', () => {
    const hugeFile = {
      name: 'large.txt',
      size: MAX_URL_FILE_BYTES + 10,
      type: 'text/plain',
    } as unknown as File;
    const res = validateUrlInput(hugeFile, true);
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('50 Mo');
  });

  it('sanitizes AbortError into clean localized message', () => {
    const abortErr = new DOMException('The user aborted a request.', 'AbortError');
    expect(cleanErrorMessage(abortErr, true)).toBe('Opération URL annulée.');
    expect(cleanErrorMessage(abortErr, false)).toBe('URL operation cancelled.');
  });

  it('sanitizes URIError malformed escape sequence', () => {
    const uriErr = new URIError('URI malformed');
    expect(cleanErrorMessage(uriErr, true)).toContain('Séquence d’échappement URI non valide');
    expect(cleanErrorMessage(uriErr, false)).toContain('Invalid or malformed URI escape sequence');
  });

  it('redacts internal OS and server paths in errors', () => {
    const leaked = new Error('Error at /home/lonewolf/orca/workspaces/api-server/url.ts');
    const cleaned = cleanErrorMessage(leaked, true);
    expect(cleaned).not.toContain('/home/');
    expect(cleaned).not.toContain('api-server');
    expect(cleaned.toLowerCase()).toContain('erreur');
  });
});
