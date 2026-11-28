import { describe, it, expect } from 'vitest';
import { getToolOgImageUrl, BASE_URL } from '@/lib/seo-ssr';
import { getBlogOgImageUrl } from '@/lib/seo-blog-ssr';

describe('OG Image Fallback Resolver', () => {
  it('serves dedicated custom 3D image for tools with dedicated artworks', () => {
    // Compress PDF
    expect(getToolOgImageUrl('en', 'compress-pdf')).toBe(`${BASE_URL}/og/tools/en/compress-pdf.png`);
    expect(getToolOgImageUrl('fr', 'compresser-pdf')).toBe(`${BASE_URL}/og/tools/fr/compresser-pdf.png`);

    // PDF to Word
    expect(getToolOgImageUrl('en', 'convert-pdf-to-word')).toBe(`${BASE_URL}/og/tools/en/convert-pdf-to-word.png`);
    expect(getToolOgImageUrl('fr', 'convertir-pdf-en-word')).toBe(`${BASE_URL}/og/tools/fr/convertir-pdf-en-word.png`);

    // PDF to Text
    expect(getToolOgImageUrl('en', 'convert-pdf-to-text')).toBe(`${BASE_URL}/og/tools/en/convert-pdf-to-text.png`);
    expect(getToolOgImageUrl('fr', 'convertir-pdf-en-texte')).toBe(`${BASE_URL}/og/tools/fr/convertir-pdf-en-texte.png`);

    // PDF Merge
    expect(getToolOgImageUrl('en', 'merge-pdf')).toBe(`${BASE_URL}/og/tools/en/merge-pdf.png`);
    expect(getToolOgImageUrl('fr', 'fusionner-pdf')).toBe(`${BASE_URL}/og/tools/fr/fusionner-pdf.png`);
  });

  it('gracefully falls back to master site 3D artwork for tools without dedicated 3D images', () => {
    expect(getToolOgImageUrl('en', 'protect-pdf')).toBe(`${BASE_URL}/og/home-en.png`);
    expect(getToolOgImageUrl('fr', 'proteger-pdf')).toBe(`${BASE_URL}/og/home-fr.png`);
    expect(getToolOgImageUrl('en', 'background-remover')).toBe(`${BASE_URL}/og/home-en.png`);
  });

  it('gracefully falls back to master site 3D artwork for blog posts without dedicated 3D images', () => {
    expect(getBlogOgImageUrl('en', 'how-to-compress-pdf-without-losing-quality')).toBe(`${BASE_URL}/og/home-en.png`);
    expect(getBlogOgImageUrl('fr', 'comment-compresser-un-pdf-sans-perte-de-qualite')).toBe(`${BASE_URL}/og/home-fr.png`);
  });
});
