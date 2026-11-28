import { describe, it, expect } from 'vitest';
import {
  getFollowUpActions,
  type FollowUpAction,
} from '@/lib/workflow-follow-up-registry';

describe('Workflow Follow-Up Registry (TDD)', () => {
  describe('PDF output format', () => {
    it('returns coherent PDF actions and excludes active tool', () => {
      const actionsEn = getFollowUpActions('pdf-compress', 'pdf', 'en');
      expect(actionsEn.length).toBeGreaterThanOrEqual(3);
      // Must not suggest compressing again
      expect(actionsEn.some((a) => a.id === 'pdf-compress')).toBe(false);
      // Must suggest logical PDF operations
      const ids = actionsEn.map((a) => a.id);
      expect(ids).toContain('pdf-protect');
      expect(ids).toContain('pdf-merge');
      // Must have English routes and labels
      const protectAction = actionsEn.find((a) => a.id === 'pdf-protect');
      expect(protectAction?.route).toBe('/en/protect-pdf');
      expect(protectAction?.title).toMatch(/protect|encrypt/i);
      expect(protectAction?.supportsHandoff).toBe(true);
    });

    it('returns French routes and labels when locale is fr', () => {
      const actionsFr = getFollowUpActions('word-to-pdf', 'pdf', 'fr');
      const compressAction = actionsFr.find((a) => a.id === 'pdf-compress');
      expect(compressAction?.route).toBe('/fr/compresser-pdf');
      expect(compressAction?.title).toMatch(/compress/i);
    });
  });

  describe('Image output format', () => {
    it('returns coherent image actions and excludes active tool and pdf-compress', () => {
      const actions = getFollowUpActions('background-remover', 'image', 'en');
      expect(actions.length).toBeGreaterThanOrEqual(6);
      expect(actions.some((a) => a.id === 'background-remover')).toBe(false);
      const ids = actions.map((a) => a.id);
      expect(ids).toContain('image-compress');
      expect(ids).toContain('image-to-pdf');
      expect(ids).toContain('image-resize');
      expect(ids).toContain('image-converter');
      expect(ids).toContain('metadata-cleaner');
      expect(ids).not.toContain('pdf-compress');
    });
  });

  describe('Data and document formats', () => {
    it('returns spreadsheet/data tools for CSV output', () => {
      const actions = getFollowUpActions('excel-to-csv', 'csv', 'en');
      const ids = actions.map((a) => a.id);
      expect(ids).toContain('csv-to-excel');
      expect(ids).toContain('csv-to-json');
      expect(ids).toContain('diff-checker');
      expect(ids).not.toContain('excel-to-pdf');
    });

    it('returns clean, non-corrupting tools for JSON output', () => {
      const actions = getFollowUpActions('csv-to-json', 'json', 'en');
      expect(actions.length).toBeGreaterThanOrEqual(6);
      const ids = actions.map((a) => a.id);
      expect(ids).toContain('json-to-csv');
      expect(ids).toContain('json-formatter');
      expect(ids).toContain('diff-checker');
      expect(ids).not.toContain('csv-to-excel');
      expect(ids).not.toContain('ai-text-scrubber');
    });

    it('returns strictly valid spreadsheet tools for XLSX output', () => {
      const actions = getFollowUpActions('pdf-to-excel', 'xlsx', 'en');
      const ids = actions.map((a) => a.id);
      expect(ids).toContain('excel-to-csv');
      expect(ids).toContain('excel-to-pdf');
      expect(ids).not.toContain('pdf-compress');
      expect(ids).not.toContain('csv-to-excel');
    });

    it('returns text processing tools for TXT output without redundant Markdown duplicates', () => {
      const actions = getFollowUpActions('pdf-to-text', 'txt', 'en');
      expect(actions.length).toBeGreaterThanOrEqual(6);
      const ids = actions.map((a) => a.id);
      expect(ids).toContain('txt-to-pdf');
      expect(ids).toContain('txt-to-docx');
      expect(ids).toContain('word-counter');
      expect(ids).toContain('ai-text-scrubber');
      expect(ids).toContain('diff-checker');
      expect(ids).toContain('base64');
      // Must NOT contain redundant markdown-to-pdf / markdown-to-docx slop
      expect(ids).not.toContain('markdown-to-pdf');
      expect(ids).not.toContain('markdown-to-docx');

      const txtToPdf = actions.find((a) => a.id === 'txt-to-pdf');
      expect(txtToPdf?.route).toBe('/en/convert-text-to-pdf');
      expect(txtToPdf?.supportsHandoff).toBe(true);

      const diff = actions.find((a) => a.id === 'diff-checker');
      expect(diff?.route).toBe('/en/text-diff-checker');
    });

    it('returns French routes for TXT output when locale is fr', () => {
      const actions = getFollowUpActions('pdf-to-text', 'txt', 'fr');
      expect(actions.length).toBeGreaterThanOrEqual(6);
      const txtToPdf = actions.find((a) => a.id === 'txt-to-pdf');
      expect(txtToPdf?.route).toBe('/fr/convertir-texte-en-pdf');
      expect(txtToPdf?.title).toBe('Convertir le texte en PDF');

      const diff = actions.find((a) => a.id === 'diff-checker');
      expect(diff?.route).toBe('/fr/comparateur-de-texte');
    });

    it('returns coherent EPUB actions (epub-to-pdf, epub-to-word) and no pdf-compress', () => {
      const actions = getFollowUpActions('word-to-epub', 'epub', 'en');
      expect(actions.length).toBeGreaterThanOrEqual(6);
      const ids = actions.map((a) => a.id);
      expect(ids).toContain('epub-to-pdf');
      expect(ids).toContain('epub-to-word');
      expect(ids).not.toContain('pdf-compress');
      expect(ids).not.toContain('word-to-markdown');
      expect(actions.find((a) => a.id === 'epub-to-pdf')?.route).toBe('/en/convert-epub-to-pdf');
    });

    it('returns coherent HTML actions without word-to-epub', () => {
      const actions = getFollowUpActions('pdf-to-html', 'html', 'en');
      expect(actions.length).toBeGreaterThanOrEqual(6);
      const ids = actions.map((a) => a.id);
      expect(ids).toContain('html-to-pdf');
      expect(ids).toContain('html-to-word');
      expect(ids).toContain('html-to-markdown');
      expect(ids).toContain('diff-checker');
      expect(ids).not.toContain('word-to-epub');
      expect(actions.find((a) => a.id === 'html-to-pdf')?.route).toBe('/en/convert-html-to-pdf');
    });

    it('returns coherent PPTX actions without PDF manipulation slop', () => {
      const actions = getFollowUpActions('pdf-to-pptx', 'pptx', 'en');
      expect(actions.length).toBeGreaterThanOrEqual(6);
      const ids = actions.map((a) => a.id);
      expect(ids).toContain('pptx-to-pdf');
      expect(ids).toContain('pptx-to-images');
      expect(ids).not.toContain('pdf-compress');
      expect(ids).not.toContain('pdf-merge');
      expect(actions.find((a) => a.id === 'pptx-to-pdf')?.route).toBe('/en/convert-powerpoint-to-pdf');
    });

    it('returns coherent ODT and RTF actions', () => {
      const odtActions = getFollowUpActions('pdf-to-odt', 'odt', 'en');
      expect(odtActions.length).toBeGreaterThanOrEqual(6);
      expect(odtActions.map((a) => a.id)).toContain('odt-to-pdf');

      const rtfActions = getFollowUpActions('pdf-to-rtf', 'rtf', 'en');
      expect(rtfActions.length).toBeGreaterThanOrEqual(6);
      expect(rtfActions.map((a) => a.id)).toContain('rtf-to-pdf');
    });
  });

  describe('Terminal utility tools (no output file)', () => {
    it('returns zero follow-up actions for password-generator or none', () => {
      const actions = getFollowUpActions('password-generator', 'none', 'en');
      expect(actions).toEqual([]);
    });
  });
});
