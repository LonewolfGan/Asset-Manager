import { describe, it, expect } from 'vitest';
import {
  sanitizeBaseName,
  normalizeExtension,
  formatConvertedFilename,
  formatTransformedFilename,
  formatBatchZipFilename,
} from '@/lib/output-naming';

describe('output-naming engine (TDD)', () => {
  describe('sanitizeBaseName', () => {
    it('strips accents and converts spaces and underscores to dashes', () => {
      expect(sanitizeBaseName('Rapport Été_2026.pdf')).toBe('Rapport-Ete-2026');
      expect(sanitizeBaseName('Présentation_Fin_d’Année (v2).pptx')).toBe('Presentation-Fin-d-Annee-v2');
    });

    it('removes illegal filesystem characters, dots within base, and collapses consecutive dashes', () => {
      expect(sanitizeBaseName('Scan #1: facture/devis (final)?.png')).toBe('Scan-1-facture-devis-final');
      expect(sanitizeBaseName('document---ultra---wide.pdf')).toBe('document-ultra-wide');
      expect(sanitizeBaseName('document.photo.jpg')).toBe('document.photo');
    });

    it('falls back to default when input is empty or invalid', () => {
      expect(sanitizeBaseName('')).toBe('document');
      expect(sanitizeBaseName('   ')).toBe('document');
      expect(sanitizeBaseName(undefined as any)).toBe('document');
      expect(sanitizeBaseName('.docx')).toBe('document');
      expect(sanitizeBaseName('...', 'image')).toBe('image');
    });
  });

  describe('normalizeExtension', () => {
    it('normalizes extension removing leading dots and lowercasing', () => {
      expect(normalizeExtension('.PDF')).toBe('pdf');
      expect(normalizeExtension('JPG')).toBe('jpg');
      expect(normalizeExtension('document.tar.gz')).toBe('gz');
      expect(normalizeExtension('')).toBe('bin');
    });
  });

  describe('formatConvertedFilename', () => {
    it('replaces extension while preserving sanitized base name', () => {
      expect(formatConvertedFilename('Mon Document.docx', 'pdf')).toBe('Mon-Document.pdf');
      expect(formatConvertedFilename('image.png', '.webp')).toBe('image.webp');
      expect(formatConvertedFilename('Rapport Annuel 2026.xlsx', 'csv')).toBe('Rapport-Annuel-2026.csv');
    });
  });

  describe('formatTransformedFilename', () => {
    it('appends technical English action with dash separator', () => {
      expect(formatTransformedFilename('contrat.pdf', 'compressed')).toBe('contrat-compressed.pdf');
      expect(formatTransformedFilename('scan.png', 'no-bg')).toBe('scan-no-bg.png');
      expect(formatTransformedFilename('photo.jpg', 'cropped')).toBe('photo-cropped.jpg');
      expect(formatTransformedFilename('photo.jpg', 'resized')).toBe('photo-resized.jpg');
      expect(formatTransformedFilename('dossier.pdf', 'protected')).toBe('dossier-protected.pdf');
      expect(formatTransformedFilename('dossier.pdf', 'unlocked')).toBe('dossier-unlocked.pdf');
      expect(formatTransformedFilename('rapport.pdf', 'watermarked')).toBe('rapport-watermarked.pdf');
      expect(formatTransformedFilename('rapport.pdf', 'numbered')).toBe('rapport-numbered.pdf');
      expect(formatTransformedFilename('page.pdf', 'rotated')).toBe('page-rotated.pdf');
      expect(formatTransformedFilename('facture.pdf', 'ocr')).toBe('facture-ocr.pdf');
      expect(formatTransformedFilename('doc.pdf', 'repaired')).toBe('doc-repaired.pdf');
      expect(formatTransformedFilename('metadata.pdf', 'cleaned')).toBe('metadata-cleaned.pdf');
    });

    it('supports custom extension overrides', () => {
      expect(formatTransformedFilename('facture.pdf', 'ocr', { extension: 'txt' })).toBe('facture-ocr.txt');
      expect(formatTransformedFilename('scan.jpg', 'no-bg', { extension: 'png' })).toBe('scan-no-bg.png');
    });

    it('supports custom page ranges and zip extensions for split operations', () => {
      expect(formatTransformedFilename('dossier.pdf', 'split', { pageRange: '1' })).toBe('dossier-page-1.pdf');
      expect(formatTransformedFilename('dossier.pdf', 'split', { pageRange: '1-3' })).toBe('dossier-pages-1-3.pdf');
      expect(formatTransformedFilename('dossier.pdf', 'split', { extension: 'zip' })).toBe('dossier-split.zip');
    });
  });

  describe('formatBatchZipFilename', () => {
    it('creates standardized archive names', () => {
      expect(formatBatchZipFilename('favicons')).toBe('favicons.zip');
      expect(formatBatchZipFilename('photos', 'compressed')).toBe('photos-compressed.zip');
      expect(formatBatchZipFilename('Images Export', 'converted')).toBe('Images-Export-converted.zip');
    });
  });
});
