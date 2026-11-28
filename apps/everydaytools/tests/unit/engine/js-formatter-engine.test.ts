import { describe, it, expect } from 'vitest';
import { JsFormatterEngine } from '@/engine/engines/js-formatter-engine';

describe('JsFormatterEngine (TDD)', () => {
  const engine = new JsFormatterEngine();

  it('handles empty input gracefully', async () => {
    const res = (await engine.execute({ code: '' })).data;
    expect(res.output).toBe('');
    expect(res.metrics.inputChars).toBe(0);
    expect(res.issues).toHaveLength(0);
  });

  it('beautifies unindented JavaScript with specified indentation', async () => {
    const raw = 'function add(a,b){return a+b;}';
    const res = (await engine.execute({
      code: raw,
      mode: 'format',
      indent: 2,
      semicolons: true,
    })).data;
    expect(res.output).toContain('function add(a, b) {');
    expect(res.output).toContain('  return a + b;');
    expect(res.metrics.totalFunctions).toBe(1);
  });

  it('transforms quote styles when requested', async () => {
    const raw = 'const str = "hello world";';
    const res = (await engine.execute({
      code: raw,
      mode: 'format',
      quotes: 'single',
    })).data;
    expect(res.output).toContain("'hello world'");
  });

  it('minifies JS and strips comments', async () => {
    const raw = `
      // Math helper
      function multiply(x, y) {
        return x * y;
      }
    `;
    const res = (await engine.execute({
      code: raw,
      mode: 'minify',
      stripComments: true,
    })).data;
    expect(res.output).not.toContain('// Math helper');
    expect(res.output).toBe('function multiply(x,y){return x*y;}');
    expect(res.metrics.savingsBytes).toBeGreaterThan(0);
  });

  it('detects unclosed braces and syntax anomalies', async () => {
    const raw = 'function broken() { if (true) { console.log("oops"); }';
    const res = (await engine.execute({ code: raw })).data;
    expect(res.issues.length).toBeGreaterThan(0);
    expect(res.issues[0].type).toBe('unclosed-brace');
  });

  it('provides synchronous executeSync method', () => {
    const res = engine.executeSync({ code: 'const x = 1;', mode: 'minify' });
    expect(res.output).toBe('const x=1;');
  });
});
