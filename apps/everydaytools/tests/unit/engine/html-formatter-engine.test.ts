import { describe, it, expect } from 'vitest';
import { HtmlFormatterEngine } from '@/engine/engines/html-formatter-engine';

describe('HtmlFormatterEngine (TDD)', () => {
  const engine = new HtmlFormatterEngine();

  it('handles empty input gracefully', async () => {
    const res = (await engine.execute({ html: '' })).data;
    expect(res.output).toBe('');
    expect(res.metrics.inputChars).toBe(0);
    expect(res.issues).toHaveLength(0);
  });

  it('formats unindented HTML with specified indentation', async () => {
    const raw = '<div><p>Hello World</p></div>';
    const res = (await engine.execute({
      html: raw,
      mode: 'format',
      indent: 2,
    })).data;
    expect(res.output).toContain('<div>\n  <p>\n    Hello World\n  </p>\n</div>');
    expect(res.metrics.totalTags).toBe(2);
  });

  it('minifies HTML and removes comments when stripComments is true', async () => {
    const raw = `
      <!-- Header comment -->
      <header>
        <h1>EverydayTools</h1>
      </header>
    `;
    const res = (await engine.execute({
      html: raw,
      mode: 'minify',
      stripComments: true,
    })).data;
    expect(res.output).not.toContain('<!-- Header comment -->');
    expect(res.output).toBe('<header><h1>EverydayTools</h1></header>');
    expect(res.metrics.savingsBytes).toBeGreaterThan(0);
  });

  it('preserves script, style, and pre tags verbatim during formatting', async () => {
    const raw = '<div><pre>  const   x = 10;  </pre></div>';
    const res = (await engine.execute({
      html: raw,
      mode: 'format',
      indent: 2,
    })).data;
    expect(res.output).toContain('const   x = 10;');
  });

  it('detects unclosed and mismatched HTML tags', async () => {
    const raw = '<div><p>Missing close div';
    const res = (await engine.execute({ html: raw })).data;
    expect(res.issues.length).toBeGreaterThan(0);
    expect(res.issues.some((i) => i.tag === 'div' || i.tag === 'p')).toBe(true);
  });

  it('provides synchronous executeSync method', () => {
    const res = engine.executeSync({ html: '<span>test</span>', mode: 'format', indent: 4 });
    expect(res.output).toContain('<span>');
  });
});
