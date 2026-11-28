import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { DocumentNextActionModal } from '@/components/conversion/DocumentNextActionModal';
import { LocaleProvider } from '@/contexts/locale-context';

describe('DocumentNextActionModal (TDD)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders compatible text actions for pdf-to-text with formatType="txt"', async () => {
    localStorage.setItem('et:locale', 'FR');
    await act(async () => {
      root.render(
        <LocaleProvider>
          <DocumentNextActionModal
            toolId="pdf-to-text"
            isOpen={true}
            onClose={vi.fn()}
            formatType="txt"
            resultBlob={new Blob(['Hello world'], { type: 'text/plain' })}
            resultFilename="extracted.txt"
          />
        </LocaleProvider>
      );
    });

    const content = document.body.textContent || '';
    expect(content).toContain('Convertir le texte en PDF');
    expect(content).toContain('Convertir en Word');
    expect(content).toContain('Compteur de mots');
  });

  it('renders English compatible text actions when locale is en', async () => {
    localStorage.setItem('et:locale', 'EN');
    await act(async () => {
      root.render(
        <LocaleProvider>
          <DocumentNextActionModal
            toolId="pdf-to-text"
            isOpen={true}
            onClose={vi.fn()}
            formatType="txt"
            resultBlob={new Blob(['Hello world'], { type: 'text/plain' })}
            resultFilename="extracted.txt"
          />
        </LocaleProvider>
      );
    });

    const content = document.body.textContent || '';
    expect(content).toContain('Convert Text to PDF');
    expect(content).toContain('Convert Text to Word');
    expect(content).toContain('Word Counter & Stats');
  });

  it('renders compatible docx actions for pdf-to-word with formatType="docx"', async () => {
    localStorage.setItem('et:locale', 'FR');
    await act(async () => {
      root.render(
        <LocaleProvider>
          <DocumentNextActionModal
            toolId="pdf-to-word"
            isOpen={true}
            onClose={vi.fn()}
            formatType="docx"
            resultBlob={new Blob(['dummy docx'], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })}
            resultFilename="document.docx"
          />
        </LocaleProvider>
      );
    });

    const content = document.body.textContent || '';
    expect(content).toContain('Convertir en PDF');
    expect(content).toContain('Convertir en Markdown');
    expect(content).toContain('Convertir en texte brut');
    expect(content).toContain('Convertir en EPUB');
  });

  it('renders compatible epub actions for pdf-to-epub with formatType="epub"', async () => {
    localStorage.setItem('et:locale', 'EN');
    await act(async () => {
      root.render(
        <LocaleProvider>
          <DocumentNextActionModal
            toolId="pdf-to-epub"
            isOpen={true}
            onClose={vi.fn()}
            formatType="epub"
            resultBlob={new Blob(['dummy epub'], { type: 'application/epub+zip' })}
            resultFilename="book.epub"
          />
        </LocaleProvider>
      );
    });

    const content = document.body.textContent || '';
    expect(content).toContain('Convert EPUB to PDF');
    expect(content).toContain('Convert EPUB to Word');
  });

  it('renders compatible html actions for pdf-to-html with formatType="html"', async () => {
    localStorage.setItem('et:locale', 'EN');
    await act(async () => {
      root.render(
        <LocaleProvider>
          <DocumentNextActionModal
            toolId="pdf-to-html"
            isOpen={true}
            onClose={vi.fn()}
            formatType="html"
            resultBlob={new Blob(['<h1>hello</h1>'], { type: 'text/html' })}
            resultFilename="index.html"
          />
        </LocaleProvider>
      );
    });

    const content = document.body.textContent || '';
    expect(content).toContain('Convert HTML to PDF');
    expect(content).toContain('Convert HTML to Word');
    expect(content).toContain('Convert HTML to Markdown');
  });

  it('renders compatible pptx actions for pdf-to-pptx with formatType="pptx"', async () => {
    localStorage.setItem('et:locale', 'EN');
    await act(async () => {
      root.render(
        <LocaleProvider>
          <DocumentNextActionModal
            toolId="pdf-to-pptx"
            isOpen={true}
            onClose={vi.fn()}
            formatType="pptx"
            resultBlob={new Blob(['dummy pptx'], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' })}
            resultFilename="slides.pptx"
          />
        </LocaleProvider>
      );
    });

    const content = document.body.textContent || '';
    expect(content).toContain('Convert PowerPoint to PDF');
    expect(content).toContain('PowerPoint to Images');
  });
});
