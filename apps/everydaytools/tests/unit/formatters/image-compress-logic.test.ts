import { describe, it, expect } from 'vitest';
import {
  getCompressionPresets,
  calculateEstimatedSize,
  calculateCompressionGain,
  generateCompressedFilename,
  validateImageCompressFile,
  cleanErrorMessage,
  MAX_IMAGE_COMPRESS_BYTES,
  ALLOWED_IMAGE_COMPRESS_MIMES,
} from '@/lib/image-compress-logic';

describe('image-compress-logic (TDD)', () => {
  describe('getCompressionPresets', () => {
    it('returns 3 presets in french when isFr is true', () => {
      const presets = getCompressionPresets(true);
      expect(presets).toHaveLength(3);
      expect(presets[0].id).toBe('light');
      expect(presets[0].name).toBe('Légère');
      expect(presets[1].id).toBe('balanced');
      expect(presets[1].name).toBe('Équilibrée');
      expect(presets[2].id).toBe('strong');
      expect(presets[2].name).toBe('Maximale');
    });

    it('returns 3 presets in english when isFr is false', () => {
      const presets = getCompressionPresets(false);
      expect(presets).toHaveLength(3);
      expect(presets[0].name).toBe('Light');
      expect(presets[1].name).toBe('Balanced');
      expect(presets[2].name).toBe('Maximum');
    });
  });

  describe('calculateEstimatedSize', () => {
    it('calculates estimated size with minimum 1024 bytes', () => {
      expect(calculateEstimatedSize(1000000, 0.4)).toBe(400000);
      expect(calculateEstimatedSize(500, 0.2)).toBe(1024);
    });
  });

  describe('calculateCompressionGain', () => {
    it('calculates positive gain percentage', () => {
      expect(calculateCompressionGain(1000000, 400000)).toBe(60);
      expect(calculateCompressionGain(1000000, 700000)).toBe(30);
    });

    it('returns 0 if compressed size is larger than original', () => {
      expect(calculateCompressionGain(500000, 600000)).toBe(0);
    });
  });

  describe('generateCompressedFilename', () => {
    it('inserts -compressed before extension', () => {
      expect(generateCompressedFilename('photo.jpg')).toBe('photo-compressed.jpg');
      expect(generateCompressedFilename('mon-image.png')).toBe('mon-image-compressed.png');
    });

    it('handles files with no extension', () => {
      expect(generateCompressedFilename('rawfile')).toBe('rawfile-compressed.bin');
    });
  });

  describe('validateImageCompressFile', () => {
    it('validates standard JPEG/PNG within 50 MB limit', () => {
      const validJpg = new File(['123'], 'banner.jpg', { type: 'image/jpeg' });
      expect(validateImageCompressFile(validJpg)).toEqual({ valid: true });

      const validWebp = new File(['123'], 'photo.webp', { type: 'image/webp' });
      expect(validateImageCompressFile(validWebp)).toEqual({ valid: true });
    });

    it('rejects oversized file (> 50 MB)', () => {
      const huge = new File([''], 'huge.jpg', { type: 'image/jpeg' });
      Object.defineProperty(huge, 'size', { value: 55 * 1024 * 1024 });
      expect(validateImageCompressFile(huge)).toEqual({
        valid: false,
        error: 'file_too_large',
      });
    });

    it('rejects unsupported file type', () => {
      const pdf = new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
      expect(validateImageCompressFile(pdf)).toEqual({
        valid: false,
        error: 'unsupported_type',
      });
    });
  });

  describe('cleanErrorMessage', () => {
    it('sanitizes internal sharp and path references', () => {
      const dirty = 'Error at /usr/local/lib/node_modules/sharp/libvips: Input buffer is corrupt';
      const cleaned = cleanErrorMessage(dirty, false);
      expect(cleaned).not.toContain('/usr/');
      expect(cleaned).not.toContain('sharp');
      expect(cleaned).toBe('Input buffer is corrupt');
    });

    it('provides bilingual fallbacks', () => {
      expect(cleanErrorMessage('', true)).toBe('Échec de la compression.');
      expect(cleanErrorMessage('', false)).toBe('Compression failed.');
    });
  });
});
