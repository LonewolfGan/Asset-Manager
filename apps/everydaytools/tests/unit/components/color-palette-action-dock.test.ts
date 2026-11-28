import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

describe('ColorPaletteActionDock SRP & Anti-Slop adherence', () => {
  const filePath = path.resolve(__dirname, '../../../src/components/color-palette/ColorPaletteActionDock.tsx');

  it('verifies the ColorPaletteActionDock file exists', () => {
    expect(fs.existsSync(filePath)).toBe(true);
  });

  it('implements unified action dock with divide-x container', () => {
    if (!fs.existsSync(filePath)) return;
    const code = fs.readFileSync(filePath, 'utf-8');
    expect(code).toContain('divide-x');
  });

  it('strictly avoids arbitrary orange hex codes', () => {
    if (!fs.existsSync(filePath)) return;
    const code = fs.readFileSync(filePath, 'utf-8');
    expect(code).not.toContain('#FF6B35');
    expect(code).not.toContain('#e85a24');
    expect(code).not.toContain('#e85a26');
  });

  it('uses var(--accent) for the signature download CTA', () => {
    if (!fs.existsSync(filePath)) return;
    const code = fs.readFileSync(filePath, 'utf-8');
    expect(code).toContain('var(--accent)');
  });

  it('does NOT contain prohibited transition-all', () => {
    if (!fs.existsSync(filePath)) return;
    const code = fs.readFileSync(filePath, 'utf-8');
    expect(code).not.toContain('transition-all');
  });

  it('preserves Anti-Monolith constraint under 300 LOC', () => {
    if (!fs.existsSync(filePath)) return;
    const code = fs.readFileSync(filePath, 'utf-8');
    const lines = code.split('\n').length;
    expect(lines).toBeLessThan(300);
  });
});
