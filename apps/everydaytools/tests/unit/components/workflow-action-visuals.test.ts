import React from 'react';
import { describe, it, expect } from 'vitest';
import { getActionVisual } from '@/components/conversion/workflow-action-visuals';

describe('Workflow Action Visuals (TDD)', () => {
  describe('Bespoke Text & Code Artworks', () => {
    it('provides bespoke crimson Acrobat artwork for txt-to-pdf', () => {
      const visual = getActionVisual('txt-to-pdf');
      expect(visual.glowColor).toBe('#DC2626');
      expect(visual.tagColor).toContain('red');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke analytical gauge artwork for word-counter', () => {
      const visual = getActionVisual('word-counter');
      expect(visual.glowColor).toBe('#10B981');
      expect(visual.tagColor).toContain('emerald');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke ultraviolet purification artwork for ai-text-scrubber', () => {
      const visual = getActionVisual('ai-text-scrubber');
      expect(visual.glowColor).toBe('#8B5CF6');
      expect(visual.tagColor).toContain('purple');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke split-diff comparison artwork for diff-checker', () => {
      const visual = getActionVisual('diff-checker');
      expect(visual.glowColor).toBe('#6366F1');
      expect(visual.tagColor).toContain('indigo');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke privacy vault artwork for metadata-cleaner', () => {
      const visual = getActionVisual('metadata-cleaner');
      expect(visual.glowColor).toBe('#0D9488');
      expect(visual.tagColor).toContain('teal');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });
  });

  describe('Bespoke Image Artworks (Zero Generic Fallbacks)', () => {
    it('provides bespoke hydraulic compression artwork for image-compress', () => {
      const visual = getActionVisual('image-compress');
      expect(visual.glowColor).toBe('#F97316');
      expect(visual.tagColor).toContain('orange');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke caliper sizing artwork for image-resize', () => {
      const visual = getActionVisual('image-resize');
      expect(visual.glowColor).toBe('#06B6D4');
      expect(visual.tagColor).toContain('cyan');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke rule-of-thirds golden ratio artwork for image-crop', () => {
      const visual = getActionVisual('image-crop');
      expect(visual.glowColor).toBe('#F59E0B');
      expect(visual.tagColor).toContain('amber');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke alpha transparency grid artwork for background-remover', () => {
      const visual = getActionVisual('background-remover');
      expect(visual.glowColor).toBe('#EC4899');
      expect(visual.tagColor).toContain('pink');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke brand seal overlay artwork for watermark-image', () => {
      const visual = getActionVisual('watermark-image');
      expect(visual.glowColor).toBe('#D97706');
      expect(visual.tagColor).toContain('amber');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('provides bespoke photo sleeve artwork for image-to-pdf', () => {
      const visual = getActionVisual('image-to-pdf');
      expect(visual.glowColor).toBe('#E11D48');
      expect(visual.tagColor).toContain('rose');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });
  });

  describe('Office & Document Core Continuity', () => {
    it('preserves authentic Microsoft Word tile for word-to-pdf and pdf-to-word', () => {
      const w1 = getActionVisual('word-to-pdf');
      const w2 = getActionVisual('pdf-to-word');
      expect(w1.glowColor).toBe('#185ABD');
      expect(w2.glowColor).toBe('#185ABD');
      expect(React.isValidElement(w1.graphic)).toBe(true);
      expect(React.isValidElement(w2.graphic)).toBe(true);
    });

    it('preserves authentic Excel tile for excel-to-pdf and csv-to-excel', () => {
      const x1 = getActionVisual('excel-to-pdf');
      const x2 = getActionVisual('csv-to-excel');
      expect(x1.glowColor).toBe('#107C41');
      expect(x2.glowColor).toBe('#107C41');
      expect(React.isValidElement(x1.graphic)).toBe(true);
      expect(React.isValidElement(x2.graphic)).toBe(true);
    });

    it('preserves authentic JSON tree brackets for json-to-csv and json-formatter', () => {
      const j1 = getActionVisual('json-to-csv');
      const j2 = getActionVisual('json-formatter');
      expect(j1.glowColor).toBe('#F59E0B');
      expect(j2.glowColor).toBe('#F59E0B');
      expect(React.isValidElement(j1.graphic)).toBe(true);
      expect(React.isValidElement(j2.graphic)).toBe(true);
    });
  });

  describe('Fallback & Default Safety', () => {
    it('falls back to DEFAULT_VISUAL for unrecognized action IDs', () => {
      const visual = getActionVisual('unknown-non-existent-action');
      expect(visual).toBeDefined();
      expect(visual.glowColor).toBe('#185ABD');
      expect(visual.tagColor).toContain('blue');
      expect(React.isValidElement(visual.graphic)).toBe(true);
      expect(visual.accentBorder).toBeDefined();
    });

    it('falls back to DEFAULT_VISUAL for empty or whitespace action ID', () => {
      const visual = getActionVisual('');
      expect(visual).toBeDefined();
      expect(visual.glowColor).toBe('#185ABD');
      expect(React.isValidElement(visual.graphic)).toBe(true);
    });
  });
});
