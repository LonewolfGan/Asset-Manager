import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { PdfSplitWorkbench } from '@/components/pdf-split/PdfSplitWorkbench';

describe('PdfSplit Modular Components (TDD Phase RED -> GREEN)', () => {
  const dummyFile = {
    name: 'document-rapport.pdf',
    size: 2048576,
  } as unknown as File;

  const dummyFormat = {
    name: 'PDF',
    extension: 'pdf',
    icon: '/icons/pdf.svg',
    color: '#EC1C24',
    subLabel: 'Document Adobe Acrobat',
  };

  const dummyPages = [
    { pageNumber: 1, dataUrl: 'data:image/jpeg;base64,abc' },
    { pageNumber: 2, dataUrl: 'data:image/jpeg;base64,def' },
    { pageNumber: 3, dataUrl: 'data:image/jpeg;base64,ghi' },
  ];

  it('renders PdfSplitWorkbench in extract mode with pages and in-place StudioActionDock', () => {
    const html = renderToString(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(PdfSplitWorkbench, {
          file: dummyFile,
          format: dummyFormat,
          pages: dummyPages,
          isLoadingThumbs: false,
          activeMode: 'extract',
          selectedPages: [1, 2],
          extractRangeFrom: 1,
          extractRangeTo: 2,
          isEditingCustomSyntax: false,
          rawSyntaxText: '1-2',
          extractAsSinglePdf: true,
          tranches: [],
          batchChunkSize: 2,
          splitViewMode: 'list',
          overlappingTranchesInfo: null,
          error: null,
          isProcessing: false,
          canConvert: true,
          isFr: true,
          t: { pdfSplit: {} },
          contactSheetRef: { current: null },
          onReset: vi.fn(),
          onModeChange: vi.fn(),
          onConvert: vi.fn(),
          onOpenMoreActions: vi.fn(),
          onRangeFromChange: vi.fn(),
          onRangeToChange: vi.fn(),
          onAddRange: vi.fn(),
          setSelectedPages: vi.fn(),
          setIsEditingCustomSyntax: vi.fn(),
          setRawSyntaxText: vi.fn(),
          setExtractAsSinglePdf: vi.fn(),
          setSplitViewMode: vi.fn(),
          setBatchChunkSize: vi.fn(),
          setTranches: vi.fn(),
          getPageTrancheIndices: () => [],
          onPageCardClick: vi.fn(),
        })
      )
    );

    expect(html).toContain('document-rapport.pdf');
    expect(html).toContain('Extraire des pages');
    expect(html).toContain('3 pages au total');
    expect(html).toContain('Sélectionner des pages à extraire');
    // StudioActionDock elements
    expect(html).toContain('Télécharger la sélection');
    expect(html).toContain("Plus d&#x27;actions");
  });
});
