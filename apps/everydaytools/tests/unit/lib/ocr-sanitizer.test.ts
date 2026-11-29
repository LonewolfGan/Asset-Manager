import { describe, it, expect } from 'vitest';
import {
  sanitizeRawOcrText,
  sanitizeOcrWords,
  isDiagramOrEmptyNoise,
  type OcrWordInfo,
} from '@/lib/ocr-sanitizer';

describe('OCR Sanitizer & Anti-Hallucination Module (TDD RED)', () => {
  describe('isDiagramOrEmptyNoise', () => {
    it('detects diagram hallucination artifacts (e.g. ON, O, ~ |)', () => {
      expect(isDiagramOrEmptyNoise('ON\nO\n')).toBe(true);
      expect(isDiagramOrEmptyNoise('~\n| \n°')).toBe(true);
      expect(isDiagramOrEmptyNoise('(&) | 247')).toBe(true);
      expect(isDiagramOrEmptyNoise('')).toBe(true);
      expect(isDiagramOrEmptyNoise('   \n  \t ')).toBe(true);
    });

    it('detects geometric 3D shape/sculpture noise with scattered micro-tokens', () => {
      const geometricNoise = `yy
2
po dl
Ce Cu >
ee 4
ee à
À
D
SiN
f
Ne
Ah é`;
      expect(isDiagramOrEmptyNoise(geometricNoise)).toBe(true);
      expect(sanitizeRawOcrText(geometricNoise)).toBe('');
    });

    it('does not flag genuine text as diagram noise', () => {
      expect(isDiagramOrEmptyNoise('École Nationale Supérieure')).toBe(false);
      expect(isDiagramOrEmptyNoise('المدرسة الوطنية العليا للذكاء الاصطناعي')).toBe(false);
      expect(isDiagramOrEmptyNoise('Invoice total: 42.50 USD')).toBe(false);
    });
  });

  describe('sanitizeRawOcrText', () => {
    it('returns empty string for pure diagram or graphic noise', () => {
      expect(sanitizeRawOcrText('ON\nO\n')).toBe('');
      expect(sanitizeRawOcrText('~\n| \n°')).toBe('');
      expect(sanitizeRawOcrText('   ---\n| | \n')).toBe('');
    });

    it('strips isolated punctuation noise lines and logo artifacts from real text', () => {
      const dirty = `|
École Nationale Supérieure de l'Intelligence Artificielle
(&) |
et Sciences des Données - Taroudant
~`;
      const cleaned = sanitizeRawOcrText(dirty);
      expect(cleaned).toContain("École Nationale Supérieure de l'Intelligence Artificielle");
      expect(cleaned).toContain('et Sciences des Données - Taroudant');
      expect(cleaned).not.toContain('(&) |');
      expect(cleaned.startsWith('|')).toBe(false);
    });

    it('preserves clean multilingual text (Arabic + French)', () => {
      const input = `المدرسة الوطنية العليا للذكاء الاصطناعي وعلوم المعطيات - تارودانت
ÉCOLE NATIONALE SUPÉRIEURE DE L'INTELLIGENCE ARTIFICIELLE
ET SCIENCES DES DONNÉES - TAROUDANT`;

      const result = sanitizeRawOcrText(input);
      expect(result).toBe(input.trim());
    });

    it('strips boundary logo noise like FINS, isolated Arabic tokens before French', () => {
      const noisy = `FINS المدرسة الوطنية العليا للذكاء الاصطناعي وعلوم المعطيات - تارودانت
ري ÉCOLE NATIONALE SUPÉRIEURE DE L'INTELLIGENCE ARTIFICIELLE
كي ET SCIENCES DES DONNEES - TAROUDANT`;

      const result = sanitizeRawOcrText(noisy);
      expect(result).toBe(`المدرسة الوطنية العليا للذكاء الاصطناعي وعلوم المعطيات - تارودانت
ÉCOLE NATIONALE SUPÉRIEURE DE L'INTELLIGENCE ARTIFICIELLE
ET SCIENCES DES DONNEES - TAROUDANT`);
    });
  });

  describe('sanitizeOcrWords (confidence filtering)', () => {
    it('rejects words with confidence below threshold and purges diagram noise', () => {
      const words: OcrWordInfo[] = [
        { text: 'ON', confidence: 42 },
        { text: 'O', confidence: 35 },
      ];

      expect(sanitizeOcrWords(words, { minWordConfidence: 55 })).toBe('');
    });

    it('filters out low-confidence logo fragments while keeping high-confidence text', () => {
      const words: OcrWordInfo[] = [
        { text: 'FINS', confidence: 38 }, // low confidence logo noise
        { text: 'المدرسة', confidence: 92 },
        { text: 'الوطنية', confidence: 95 },
        { text: '(&)', confidence: 25 },
        { text: 'ÉCOLE', confidence: 94 },
        { text: 'NATIONALE', confidence: 96 },
      ];

      const result = sanitizeOcrWords(words, { minWordConfidence: 60 });
      expect(result).toContain('المدرسة الوطنية');
      expect(result).toContain('ÉCOLE NATIONALE');
      expect(result).not.toContain('FINS');
      expect(result).not.toContain('(&)');
    });
  });
});
