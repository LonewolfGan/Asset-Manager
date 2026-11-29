import { describe, it, expect } from 'vitest';
import {
  FORMAT_THEMES,
  getFormatTheme,
  resolveFormatColor,
  getImageFormat,
  getPdfFormat,
  getTextFormat,
} from '@/config/format-registry';

describe('Format Registry & Central Theme System (TDD RED)', () => {
  it('defines valid hex colors for all official format themes (no invalid css keywords or unparsed vars)', () => {
    const hexColorRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

    expect(FORMAT_THEMES.image.color).toBe('#FF6B35');
    expect(hexColorRegex.test(FORMAT_THEMES.image.color)).toBe(true);

    expect(FORMAT_THEMES.pdf.color).toBe('#EC1C24');
    expect(hexColorRegex.test(FORMAT_THEMES.pdf.color)).toBe(true);

    expect(FORMAT_THEMES.word.color).toBe('#185ABD');
    expect(hexColorRegex.test(FORMAT_THEMES.word.color)).toBe(true);

    expect(FORMAT_THEMES.excel.color).toBe('#107C41');
    expect(hexColorRegex.test(FORMAT_THEMES.excel.color)).toBe(true);

    expect(FORMAT_THEMES.powerpoint.color).toBe('#D83B01');
    expect(hexColorRegex.test(FORMAT_THEMES.powerpoint.color)).toBe(true);

    expect(FORMAT_THEMES.text.color).toBe('#4B5563');
    expect(hexColorRegex.test(FORMAT_THEMES.text.color)).toBe(true);

    expect(FORMAT_THEMES.epub.color).toBe('#8B5CF6');
    expect(hexColorRegex.test(FORMAT_THEMES.epub.color)).toBe(true);

    expect(FORMAT_THEMES.html.color).toBe('#E34F26');
    expect(hexColorRegex.test(FORMAT_THEMES.html.color)).toBe(true);

    expect(FORMAT_THEMES.markdown.color).toBe('#0284C7');
    expect(hexColorRegex.test(FORMAT_THEMES.markdown.color)).toBe(true);

    expect(FORMAT_THEMES.csv.color).toBe('#10B981');
    expect(hexColorRegex.test(FORMAT_THEMES.csv.color)).toBe(true);

    expect(FORMAT_THEMES.json.color).toBe('#F59E0B');
    expect(hexColorRegex.test(FORMAT_THEMES.json.color)).toBe(true);
  });

  it('provides helper functions for common formats with localized subLabels', () => {
    const frImage = getImageFormat(true);
    expect(frImage.name).toBe('Image');
    expect(frImage.color).toBe('#FF6B35');
    expect(frImage.icon).toBe('/icons/image.svg');
    expect(frImage.subLabel).toContain('JPG');

    const enImage = getImageFormat(false);
    expect(enImage.name).toBe('Image');
    expect(enImage.color).toBe('#FF6B35');

    const pdf = getPdfFormat(true);
    expect(pdf.name).toBe('PDF');
    expect(pdf.color).toBe('#EC1C24');
    expect(pdf.icon).toBe('/icons/pdf.svg');

    const txt = getTextFormat(true);
    expect(txt.name).toBe('Texte');
    expect(txt.color).toBe('#4B5563');
  });

  it('resolves format colors from extensions and mime types', () => {
    expect(resolveFormatColor('png')).toBe('#0066FF');
    expect(resolveFormatColor('jpg')).toBe('#22A654');
    expect(resolveFormatColor('jpeg')).toBe('#22A654');
    expect(resolveFormatColor('webp')).toBe('#009688');
    expect(resolveFormatColor('pdf')).toBe('#EC1C24');
    expect(resolveFormatColor('docx')).toBe('#185ABD');
    expect(resolveFormatColor('xlsx')).toBe('#107C41');
    expect(resolveFormatColor('pptx')).toBe('#D83B01');
    expect(resolveFormatColor('txt')).toBe('#4B5563');
    expect(resolveFormatColor('image')).toBe('#FF6B35');
    expect(resolveFormatColor('unknown')).toBe('#FF6B35');
  });
});
