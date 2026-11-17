import { describe, it, expect, beforeEach } from 'vitest';
import { createMarkdownToDocxEngine } from '@/engine/engines/markdown-to-docx-engine';

describe('Markdown to DOCX Client Engine (TDD)', () => {
  let engine: ReturnType<typeof createMarkdownToDocxEngine>;

  beforeEach(() => {
    engine = createMarkdownToDocxEngine();
  });

  it('converts basic markdown document into DOCX Blob with correct metadata', async () => {
    const mdContent = '# Welcome\n\nThis is a **test** document with *italic* text.';
    const file = new File([mdContent], 'article.md', { type: 'text/markdown' });

    const result = await engine.execute(file);

    expect(result.filename).toBe('article.docx');
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.data.size).toBeGreaterThan(500);
    expect(result.metadata.stats).toBeDefined();
    expect((result.metadata.stats as any).headings).toBe(1);
  });

  it('converts GFM tables into DOCX table structures', async () => {
    const mdContent = `
| Item | Price |
| :--- | :--- |
| Apple | $1.00 |
| Banana | $0.50 |
`;
    const file = new File([mdContent], 'table.md', { type: 'text/markdown' });

    const result = await engine.execute(file);

    expect(result.filename).toBe('table.docx');
    expect(result.data.size).toBeGreaterThan(500);
    expect((result.metadata.stats as any).tables).toBe(1);
  });

  it('converts lists, code blocks and blockquotes', async () => {
    const mdContent = `
- Bullet 1
- Bullet 2

1. Numbered 1
2. Numbered 2

> Wisdom quote

\`\`\`js
console.log('hello');
\`\`\`
`;
    const file = new File([mdContent], 'rich.md', { type: 'text/markdown' });

    const result = await engine.execute(file, { font: 'Arial', fontSize: 12 });

    expect(result.filename).toBe('rich.docx');
    expect(result.data.size).toBeGreaterThan(500);
  });

  it('reports progress updates from reading to done', async () => {
    const progressUpdates: any[] = [];
    const file = new File(['# Title\n\nContent.'], 'test.md', { type: 'text/markdown' });

    await engine.execute(file, {
      onProgress: (p) => progressUpdates.push(p),
    });

    expect(progressUpdates.length).toBeGreaterThanOrEqual(3);
    expect(progressUpdates[0].stage).toBe('reading');
    expect(progressUpdates[progressUpdates.length - 1].stage).toBe('done');
    expect(progressUpdates[progressUpdates.length - 1].percent).toBe(100);
  });

  it('respects AbortSignal and aborts execution', async () => {
    const controller = new AbortController();
    controller.abort();

    const file = new File(['# Aborted'], 'abort.md', { type: 'text/markdown' });

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow(
      'Operation aborted'
    );
  });

  it('rejects empty markdown files', async () => {
    const file = new File([''], 'empty.md', { type: 'text/markdown' });

    await expect(engine.execute(file)).rejects.toThrow(
      /Le contenu Markdown est vide|Markdown content is empty/
    );
  });
});
