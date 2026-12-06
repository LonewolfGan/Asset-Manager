import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve(__dirname, '../../../src');

function readDirTsRecursive(dir: string): string {
  if (!fs.existsSync(dir)) return '';
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .map((entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) return readDirTsRecursive(fullPath);
      return entry.name.endsWith('.ts') ? fs.readFileSync(fullPath, 'utf8') : '';
    })
    .join('\n');
}

const FORBIDDEN_FALSE_CLAIMS = [
  /runs entirely in (the|your) browser — no image is sent to any server/i,
  /runs entirely in (the|your) browser, with no upload to any server/i,
  /runs entirely in (the|your) browser — no server involved/i,
  /never sent to a server/i,
  /sans envoi à un serveur/i,
  /no image is sent to any server/i,
  /aucune image n'est envoyée à un serveur/i,
];

describe('Global Architectural Truth & Anti-Misleading Copy (TDD Phase RED)', () => {
  it('ensures tools-seo-data contains strictly zero false serverless/browser-only claims', () => {
    const content = [
      fs.readFileSync(path.join(SRC_DIR, 'config/tools-seo-data.ts'), 'utf8'),
      readDirTsRecursive(path.join(SRC_DIR, 'config/tools-seo')),
    ].join('\n');
    FORBIDDEN_FALSE_CLAIMS.forEach((pattern) => {
      expect(pattern.test(content)).toBe(false);
    });
  });

  it('ensures tools.config.ts contains zero false claims', () => {
    const content = fs.readFileSync(path.join(SRC_DIR, 'config/tools.config.ts'), 'utf8');
    FORBIDDEN_FALSE_CLAIMS.forEach((pattern) => {
      expect(pattern.test(content)).toBe(false);
    });
  });

  it('ensures home-human-desc.ts contains zero false claims', () => {
    const content = fs.readFileSync(path.join(SRC_DIR, 'lib/home-human-desc.ts'), 'utf8');
    FORBIDDEN_FALSE_CLAIMS.forEach((pattern) => {
      expect(pattern.test(content)).toBe(false);
    });
  });

  it('ensures i18n wordToPdf does not claim to run in-browser without server upload', () => {
    const content = readDirTsRecursive(path.join(SRC_DIR, 'i18n'));
    expect(/wordToPdf:[^}]+runs entirely in your browser/s.test(content)).toBe(false);
    expect(/wordToPdf:[^}]+s'exécute entièrement dans votre navigateur/s.test(content)).toBe(false);
  });
});
