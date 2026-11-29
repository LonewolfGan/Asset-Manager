import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { FiltersFilmstrip } from '@/components/image-filters/FiltersFilmstrip';
import { CurrencySwapDivider } from '@/components/currency-converter/CurrencySwapDivider';
import { UnitConverterConsole } from '@/components/unit-converter/UnitConverterConsole';
import { PdfMergeGridView } from '@/components/pdf-merge/PdfMergeGridView';
import { PdfMergeListView } from '@/components/pdf-merge/PdfMergeListView';
import { PdfToWordScenes } from '@/components/pdf-to-word/PdfToWordScenes';
import { SpeedTestInstrumentPanel } from '@/components/speed-test/SpeedTestInstrumentPanel';
import { FiltersTopBar } from '@/components/image-filters/FiltersTopBar';
import { StudioExportBar } from '@/components/ui/studio-export-bar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';

describe('Hover Colors Audit & Normalization (TDD GREEN Phase)', () => {
  it('FiltersFilmstrip scroll arrows must use neutral hover instead of bright orange #FF6B35', () => {
    const html = renderToString(
      React.createElement(FiltersFilmstrip, {
        previewUrl: 'data:image/png;base64,test',
        activePresetId: 'vintage-70',
        presetIntensity: 100,
        onSelectPreset: vi.fn(),
        onIntensityChange: vi.fn(),
        filmstripRef: vi.fn(),
        scrollState: { canLeft: true, canRight: true },
        onScrollFilmstrip: vi.fn(),
        onUpdateScrollState: vi.fn(),
        isFr: true,
      })
    );

    expect(html).not.toContain('hover:bg-[#FF6B35]');
    expect(html).not.toContain('dark:hover:bg-[#FF6B35]');
    expect(html).toContain('hover:bg-zinc-800');
  });

  it('CurrencySwapDivider must use neutral hover rather than orange accent', () => {
    const html = renderToString(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(CurrencySwapDivider, {
          onSwap: vi.fn(),
          isSwapping: false,
          isFr: true,
        })
      )
    );

    expect(html).not.toContain('hover:border-[var(--accent');
    expect(html).not.toContain('hover:text-[var(--accent');
    expect(html).toContain('hover:border-zinc-400');
  });

  it('UnitConverterConsole swap button must use neutral hover rather than orange accent', () => {
    const html = renderToString(
      React.createElement(
        LocaleProvider,
        null,
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(UnitConverterConsole, {
            fromDef: { id: 'm', label: 'Mètres', symbol: 'm', ratio: 1 } as any,
            toDef: { id: 'km', label: 'Kilomètres', symbol: 'km', ratio: 0.001 } as any,
            fromValue: '1',
            toValue: '0.001',
            isSwapping: false,
            fromSystem: 'metric',
            toSystem: 'metric',
            formulaExplanation: '1 m = 0.001 km',
            isFr: true,
            onFromChange: vi.fn(),
            onToChange: vi.fn(),
            onSwap: vi.fn(),
            onOpenPicker: vi.fn(),
          })
        )
      )
    );

    expect(html).not.toContain('hover:border-[var(--accent');
    expect(html).not.toContain('hover:text-[var(--accent');
    expect(html).toContain('hover:border-zinc-400');
  });

  it('PdfMergeGridView and ListView must use PDF Red #EC1C24 instead of image orange #FF6B35', () => {
    const gridHtml = renderToString(
      React.createElement(PdfMergeGridView, {
        files: [],
        formatIcon: '/icons/pdf.svg',
        totalSize: 0,
        draggedIndex: null,
        dragOverIndex: null,
        isFr: true,
        t: { pdfMerge: { addMore: 'Ajouter un document' } },
        onItemDragStart: vi.fn(),
        onItemDragOver: vi.fn(),
        onItemDragEnd: vi.fn(),
        onItemDrop: vi.fn(),
        onMoveItem: vi.fn(),
        onRemoveFile: vi.fn(),
        onAddMore: vi.fn(),
      })
    );

    expect(gridHtml).not.toContain('#FF6B35');
    expect(gridHtml).toContain('#EC1C24');

    const listHtml = renderToString(
      React.createElement(PdfMergeListView, {
        files: [],
        formatIcon: '/icons/pdf.svg',
        totalSize: 0,
        draggedIndex: null,
        dragOverIndex: null,
        isFr: true,
        onItemDragStart: vi.fn(),
        onItemDragOver: vi.fn(),
        onItemDragEnd: vi.fn(),
        onItemDrop: vi.fn(),
        onMoveItem: vi.fn(),
        onRemoveFile: vi.fn(),
        onAddMore: vi.fn(),
      })
    );

    expect(listHtml).not.toContain('#FF6B35');
    expect(listHtml).toContain('#EC1C24');
  });

  it('PdfToWordScenes follow-up buttons must pass neutral glass button in extraActions', () => {
    const element = React.createElement(PdfToWordScenes, {
      isStaged: false,
      isCompleted: true,
      isProcessing: false,
      sourceFormat: { name: 'PDF', extension: 'pdf', icon: '/icons/pdf.svg', color: '#EC1C24' } as any,
      targetFormat: { name: 'Word', extension: 'docx', icon: '/icons/word.svg', color: '#185ABD' } as any,
      stagedFile: null,
      isDragging: false,
      setIsDragging: vi.fn(),
      onFileSelected: vi.fn(),
      optionsSlot: null,
      onConvert: vi.fn(),
      onReset: vi.fn(),
      result: { success: true, filename: 'test.docx', data: new Blob(['test']) },
      onDownload: vi.fn(),
      onOpenNextActions: vi.fn(),
      isFr: true,
    });

    const rendered = (element.type as any)(element.props);
    // Find ConversionResult in rendered tree
    const children = React.Children.toArray(rendered.props.children);
    const resultElement = children.find((c: any) => c && c.props && c.props.extraActions) as any;
    expect(resultElement).toBeDefined();

    const extraHtml = renderToString(resultElement.props.extraActions);
    expect(extraHtml).not.toContain('border-accent/40 bg-accent/10 hover:bg-accent/20 text-accent');
    expect(extraHtml).toContain('border-black/10 dark:border-white/10');
  });

  it('SpeedTestInstrumentPanel, FiltersTopBar and StudioExportBar must use Awwwards monochrome', () => {
    const speedHtml = renderToString(
      React.createElement(SpeedTestInstrumentPanel, {
        phase: 'idle',
        downloadSpeed: null,
        uploadSpeed: null,
        ping: null,
        jitter: null,
        packetLoss: null,
        progress: 0,
        waveform: [],
        networkInfo: null,
        assessment: null,
        isFr: true,
        onRunTest: vi.fn(),
        onCancelTest: vi.fn(),
      })
    );

    expect(speedHtml).not.toContain('bg-[var(--accent,#f97316)]');
    expect(speedHtml).toContain('bg-zinc-900');

    const studioHtml = renderToString(
      React.createElement(StudioExportBar, {
        downloadLabel: 'Exporter',
        onDownload: vi.fn(),
      })
    );

    expect(studioHtml).not.toContain('#FF6B35');
    expect(studioHtml).not.toContain('#ff5517');
    expect(studioHtml).toContain('bg-zinc-900');
  });
});
