import { describe, it, expect } from 'vitest';
import { CssFormatterEngine } from '@/engine/engines/css-formatter-engine';

describe('CssFormatterEngine (TDD)', () => {
  const engine = new CssFormatterEngine();

  it('handles empty input gracefully', async () => {
    const res = (await engine.execute({ css: '' })).data;
    expect(res.output).toBe('');
    expect(res.metrics.inputChars).toBe(0);
    expect(res.issues).toHaveLength(0);
  });

  it('formats unindented CSS with specified indentation and sorted properties', async () => {
    const raw = 'body{color:red;background:blue;}';
    const res = (await engine.execute({
      css: raw,
      mode: 'format',
      indent: 2,
      sortProperties: true,
    })).data;
    expect(res.output).toContain('background: blue;');
    expect(res.output).toContain('color: red;');
    expect(res.output.indexOf('background')).toBeLessThan(res.output.indexOf('color'));
  });

  it('minifies CSS and removes comments', async () => {
    const raw = `
      /* Header banner */
      .banner {
        display: flex;
        align-items: center;
      }
    `;
    const res = (await engine.execute({
      css: raw,
      mode: 'minify',
      stripComments: true,
    })).data;
    expect(res.output).not.toContain('/* Header banner */');
    expect(res.output).toBe('.banner{display:flex;align-items:center}');
    expect(res.metrics.savingsBytes).toBeGreaterThan(0);
  });

  it('preserves calc() expressions and literal strings during minification', async () => {
    const raw = '.box { width: calc(100% - 20px); content: "/* not a comment */"; }';
    const res = (await engine.execute({ css: raw, mode: 'minify' })).data;
    expect(res.output).toContain('calc(100% - 20px)');
    expect(res.output).toContain('"/* not a comment */"');
  });

  it('detects structural syntax issues like unclosed blocks', async () => {
    const raw = '.broken { color: red;';
    const res = (await engine.execute({ css: raw })).data;
    expect(res.issues.length).toBeGreaterThan(0);
    expect(res.issues[0].type).toBe('unclosed-block');
  });

  it('provides synchronous executeSync method', () => {
    const res = engine.executeSync({ css: '.a { margin: 0; }', mode: 'minify' });
    expect(res.output).toBe('.a{margin:0}');
  });
});
