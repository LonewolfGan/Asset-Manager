import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ConversionResult } from '@/components/conversion/ConversionResult';

describe('ConversionResult (TDD)', () => {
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
    // Clean up any Radix portals
    document.querySelectorAll('[data-radix-portal]').forEach((el) => el.remove());
  });

  const mockFormat = {
    id: 'docx',
    name: 'Word',
    extension: '.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    icon: '/icons/word.svg',
    color: '#2B579A',
  };

  it('renders strictly two buttons: harmonized Download and Actions dropdown trigger', async () => {
    const handleDownload = vi.fn();
    const handleReset = vi.fn();
    const handleNextAction = vi.fn();

    await act(async () => {
      root.render(
        <ConversionResult
          targetFormat={mockFormat}
          resultFileName="report.docx"
          resultFileSize={12345}
          downloadBtnLabel="Download DOCX"
          resetBtnLabel="Convert another document"
          onDownload={handleDownload}
          onReset={handleReset}
          onOpenNextAction={handleNextAction}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('report.docx');

    // 1. Download button must be strictly "Download" (no extension, harmonized)
    const downloadBtn = container.querySelector('button[data-testid="conversion-result-download-btn"]') as HTMLButtonElement;
    expect(downloadBtn).not.toBeNull();
    expect(downloadBtn.textContent?.trim()).toBe('Download');

    // 2. Actions button must be strictly "More actions"
    const actionsBtn = container.querySelector('button[data-testid="conversion-result-actions-dropdown-btn"]') as HTMLButtonElement;
    expect(actionsBtn).not.toBeNull();
    expect(actionsBtn.textContent?.trim()).toBe('More actions');

    // Exactly 2 buttons rendered in the action dock
    const actionDockButtons = container.querySelectorAll('button');
    expect(actionDockButtons.length).toBe(2);

    // Clicking download triggers callback
    act(() => {
      downloadBtn.click();
    });
    expect(handleDownload).toHaveBeenCalledTimes(1);
  });

  it('renders harmonized "Télécharger" in French mode', async () => {
    await act(async () => {
      root.render(
        <ConversionResult
          targetFormat={mockFormat}
          resultFileName="rapport.docx"
          resultFileSize={12345}
          downloadBtnLabel="Télécharger le fichier Word (.DOCX)"
          resetBtnLabel="Recommencer"
          onDownload={vi.fn()}
          onReset={vi.fn()}
          isFr={true}
        />
      );
    });

    const downloadBtn = container.querySelector('button[data-testid="conversion-result-download-btn"]') as HTMLButtonElement;
    expect(downloadBtn).not.toBeNull();
    expect(downloadBtn.textContent?.trim()).toBe('Télécharger');

    const actionsBtn = container.querySelector('button[data-testid="conversion-result-actions-dropdown-btn"]') as HTMLButtonElement;
    expect(actionsBtn).not.toBeNull();
    expect(actionsBtn.textContent?.trim()).toBe("Plus d'actions");
  });

  it('opens Actions dropdown and triggers next action and reset callbacks', async () => {
    const handleNextAction = vi.fn();
    const handleReset = vi.fn();

    await act(async () => {
      root.render(
        <ConversionResult
          targetFormat={mockFormat}
          resultFileName="report.docx"
          resultFileSize={12345}
          downloadBtnLabel="Download DOCX"
          resetBtnLabel="Convert another document"
          onDownload={vi.fn()}
          onReset={handleReset}
          onOpenNextAction={handleNextAction}
          isFr={false}
        />
      );
    });

    const actionsBtn = container.querySelector('button[data-testid="conversion-result-actions-dropdown-btn"]') as HTMLButtonElement;
    expect(actionsBtn).not.toBeNull();

    // Click Actions dropdown trigger (Radix Menu requires pointerdown or click in DOM)
    await act(async () => {
      actionsBtn.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
      actionsBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      actionsBtn.click();
    });

    // Check menu content in document.body (rendered via Portal)
    const nextActionItem = document.querySelector('[data-testid="conversion-result-next-action-item"]') as HTMLElement;
    expect(nextActionItem).not.toBeNull();
    expect(nextActionItem.textContent).toContain('Next actions');

    const resetItem = document.querySelector('[data-testid="conversion-result-reset-item"]') as HTMLElement;
    expect(resetItem).not.toBeNull();
    expect(resetItem.textContent).toContain('Convert another document');

    // Trigger next action item
    await act(async () => {
      nextActionItem.click();
    });
    expect(handleNextAction).toHaveBeenCalledTimes(1);
  });

  it('supports preview action inside the dropdown', async () => {
    const handlePreview = vi.fn();

    await act(async () => {
      root.render(
        <ConversionResult
          targetFormat={mockFormat}
          resultFileName="report.docx"
          resultFileSize={12345}
          downloadBtnLabel="Download"
          resetBtnLabel="Convert another document"
          onDownload={vi.fn()}
          onReset={vi.fn()}
          onPreview={handlePreview}
          previewLabel="Preview result"
          isFr={false}
        />
      );
    });

    const actionsBtn = container.querySelector('button[data-testid="conversion-result-actions-dropdown-btn"]') as HTMLButtonElement;
    await act(async () => {
      actionsBtn.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
      actionsBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      actionsBtn.click();
    });

    const previewItem = document.querySelector('[data-testid="conversion-result-preview-item"]') as HTMLElement;
    expect(previewItem).not.toBeNull();
    expect(previewItem.textContent).toContain('Preview result');

    await act(async () => {
      previewItem.click();
    });
    expect(handlePreview).toHaveBeenCalledTimes(1);
  });

  it('supports copy action inside the dropdown', async () => {
    const handleCopy = vi.fn();

    await act(async () => {
      root.render(
        <ConversionResult
          targetFormat={mockFormat}
          resultFileName="report.docx"
          resultFileSize={12345}
          downloadBtnLabel="Download"
          resetBtnLabel="Convert another document"
          onDownload={vi.fn()}
          onReset={vi.fn()}
          onCopy={handleCopy}
          copyLabel="Copy text"
          isFr={false}
        />
      );
    });

    const actionsBtn = container.querySelector('button[data-testid="conversion-result-actions-dropdown-btn"]') as HTMLButtonElement;
    await act(async () => {
      actionsBtn.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
      actionsBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      actionsBtn.click();
    });

    const copyItem = document.querySelector('[data-testid="conversion-result-copy-item"]') as HTMLElement;
    expect(copyItem).not.toBeNull();
    expect(copyItem.textContent).toContain('Copy text');

    await act(async () => {
      copyItem.click();
    });
    expect(handleCopy).toHaveBeenCalledTimes(1);
  });

  it('applies mobile-safe max-width and truncation to prevent filename overflow', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <ConversionResult
            targetFormat={mockFormat}
            resultFileName="Fiche-de-Synthese-Audit-de-Conformite-Tres-Long-Nom-De-Fichier.docx"
            resultFileSize={12345}
            onDownload={vi.fn()}
            isFr={true}
          />
        </TooltipProvider>
      );
    });

    const heading = container.querySelector('h3');
    expect(heading).not.toBeNull();
    // Must contain responsive mobile viewport constraint and truncation
    expect(heading?.className).toContain('w-full');
    expect(heading?.className).toContain('max-w-[85vw]');
    expect(heading?.className).toContain('sm:max-w-xl');
    expect(heading?.className).toContain('truncate');
  });
});
