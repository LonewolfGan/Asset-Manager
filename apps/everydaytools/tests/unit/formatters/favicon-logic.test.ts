import { describe, it, expect } from 'vitest';
import {
  MAX_FAVICON_IMAGE_BYTES,
  ACCEPTED_FAVICON_MIMES,
  FAVICON_SIZES,
  SHAPE_OPTIONS,
  BG_PRESETS,
  FAVICON_ASSETS,
  validateFaviconFile,
  cleanErrorMessage,
  generateHtmlSnippet,
  generateWebManifestSnippet,
  generateNextJsSnippet,
  buildClientIco,
} from '@/lib/favicon-logic';

describe('favicon-logic (TDD Unit Tests)', () => {
  describe('Constants & Configuration', () => {
    it('définit un plafond de 25 Mo', () => {
      expect(MAX_FAVICON_IMAGE_BYTES).toBe(25 * 1024 * 1024);
    });

    it('inclut tous les types MIME favicon courants', () => {
      expect(ACCEPTED_FAVICON_MIMES).toContain('image/png');
      expect(ACCEPTED_FAVICON_MIMES).toContain('image/jpeg');
      expect(ACCEPTED_FAVICON_MIMES).toContain('image/webp');
      expect(ACCEPTED_FAVICON_MIMES).toContain('image/svg+xml');
      expect(ACCEPTED_FAVICON_MIMES).toContain('image/avif');
    });

    it('contient la liste des tailles et options de formes valides', () => {
      expect(FAVICON_SIZES.length).toBeGreaterThanOrEqual(8);
      expect(SHAPE_OPTIONS.map((s) => s.id)).toEqual(['square', 'rounded', 'squircle', 'circle']);
      expect(BG_PRESETS.length).toBeGreaterThanOrEqual(4);
      expect(FAVICON_ASSETS.some((a) => a.filename === 'favicon.ico')).toBe(true);
      expect(FAVICON_ASSETS.some((a) => a.filename === 'apple-touch-icon.png')).toBe(true);
    });
  });

  describe('validateFaviconFile()', () => {
    it('rejette les entrées nulles ou invalides', () => {
      expect(validateFaviconFile(null as any, true).valid).toBe(false);
      expect(validateFaviconFile(undefined as any, false).valid).toBe(false);
      expect(validateFaviconFile({} as any, true).valid).toBe(false);
    });

    it('rejette les fichiers dépassant 25 Mo', () => {
      const file = new File(['x'], 'big.png', { type: 'image/png' });
      Object.defineProperty(file, 'size', { value: 30 * 1024 * 1024 });

      const resFr = validateFaviconFile(file, true);
      expect(resFr.valid).toBe(false);
      expect(resFr.error).toMatch(/25 Mo/);

      const resEn = validateFaviconFile(file, false);
      expect(resEn.valid).toBe(false);
      expect(resEn.error).toMatch(/25 MB/);
    });

    it('rejette les types MIME non supportés', () => {
      const file = new File(['text'], 'doc.txt', { type: 'text/plain' });
      const res = validateFaviconFile(file, true);
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/format/i);
    });

    it('accepte les images valides (PNG, JPEG, WebP, AVIF, SVG)', () => {
      const png = new File(['png'], 'icon.png', { type: 'image/png' });
      expect(validateFaviconFile(png, true).valid).toBe(true);

      const jpg = new File(['jpg'], 'icon.jpg', { type: 'image/jpeg' });
      expect(validateFaviconFile(jpg, false).valid).toBe(true);

      const svg = new File(['<svg></svg>'], 'icon.svg', { type: 'image/svg+xml' });
      expect(validateFaviconFile(svg, true).valid).toBe(true);

      const svgExt = new File(['<svg></svg>'], 'logo.svg', { type: 'application/octet-stream' });
      expect(validateFaviconFile(svgExt, true).valid).toBe(true);
    });
  });

  describe('cleanErrorMessage()', () => {
    it('retourne un message par défaut si l’erreur est vide', () => {
      expect(cleanErrorMessage(null, true)).toMatch(/impossible de générer/i);
      expect(cleanErrorMessage(undefined, false)).toMatch(/unable to generate/i);
    });

    it('neutralise les fuites d’infrastructure Sharp / libvips / C++ / paths', () => {
      const rawLeak = 'Error in Sharp/libvips C++ pipeline at /tmp/everydaytools/abc: Segmentation fault';
      const cleanFr = cleanErrorMessage(rawLeak, true);
      expect(cleanFr).not.toContain('Sharp');
      expect(cleanFr).not.toContain('libvips');
      expect(cleanFr).not.toContain('/tmp/');
      expect(cleanFr).toMatch(/erreur/i);
      expect(cleanFr).toContain('favicons');

      const cleanEn = cleanErrorMessage(rawLeak, false);
      expect(cleanEn).not.toContain('Sharp');
      expect(cleanEn).toMatch(/an error occurred/i);
    });

    it('préserve les messages d’erreur utilisateurs légitimes', () => {
      const userMsg = 'Le fichier est corrompu ou illisible.';
      expect(cleanErrorMessage(userMsg, true)).toBe(userMsg);
    });
  });

  describe('Snippet Generators & ICO Builder', () => {
    it('génère un extrait HTML valide avec balises link', () => {
      const htmlFr = generateHtmlSnippet('#FF6B35', true);
      expect(htmlFr).toContain('/favicon.ico');
      expect(htmlFr).toContain('apple-touch-icon.png');
      expect(htmlFr).toContain('#FF6B35');

      const htmlEn = generateHtmlSnippet('transparent', false);
      expect(htmlEn).toContain('/favicon-16x16.png');
      expect(htmlEn).toContain('#ffffff');
    });

    it('génère un Web App Manifest JSON valide', () => {
      const manifestStr = generateWebManifestSnippet('#18181B', true, 'TestApp');
      const manifest = JSON.parse(manifestStr);
      expect(manifest.name).toBe('TestApp');
      expect(manifest.icons.length).toBe(2);
      expect(manifest.theme_color).toBe('#18181B');
      expect(manifest.display).toBe('standalone');
    });

    it('génère le snippet Next.js App Router', () => {
      const nextSnippet = generateNextJsSnippet();
      expect(nextSnippet).toContain('export const metadata');
      expect(nextSnippet).toContain('apple-touch-icon.png');
    });

    it('construit un conteneur binaire ICO valide', () => {
      const icoBlob = buildClientIco([
        { size: 16, bytes: new Uint8Array(50) },
        { size: 32, bytes: new Uint8Array(100) },
      ]);
      expect(icoBlob).toBeInstanceOf(Blob);
      expect(icoBlob.type).toBe('image/x-icon');
      expect(icoBlob.size).toBe(6 + 32 + 150);
    });
  });
});
