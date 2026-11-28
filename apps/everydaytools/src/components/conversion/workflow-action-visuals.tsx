import React from 'react';
import {
  CompressGraphic,
  ProtectGraphic,
  MergeGraphic,
  PaginateGraphic,
  WatermarkGraphic,
  SplitGraphic,
  RotatePdfGraphic,
} from './WorkflowGraphics';
import {
  WordDocGraphic,
  ExcelSheetGraphic,
  CsvTableGraphic,
  JsonTreeGraphic,
  MarkdownGraphic,
  TextDocGraphic,
  EpubBookGraphic,
  HtmlCodeGraphic,
  PptxSlideGraphic,
} from './DocumentWorkflowGraphics';
import {
  TxtToPdfGraphic,
  WordCounterGraphic,
  AiScrubberGraphic,
  DiffCheckerGraphic,
  MetadataCleanGraphic,
} from './TextWorkflowGraphics';
import {
  ImageCompressGraphic,
  ImageResizeGraphic,
  ImageCropGraphic,
  BackgroundRemoverGraphic,
  ImageWatermarkGraphic,
  ImageToPdfGraphic,
} from './ImageWorkflowGraphics';

export interface ActionVisualConfig {
  graphic: React.ReactNode;
  tagColor: string;
  accentBorder: string;
  glowColor: string;
}

const VISUAL_REGISTRY: Record<string, ActionVisualConfig> = {
  // ─── PDF PACK (ARCHITECTURAL VECTOR BLUEPRINTS) ───
  'pdf-compress': { graphic: <CompressGraphic />, tagColor: 'text-orange-600 dark:text-orange-400', accentBorder: 'hover:border-orange-500/50 dark:hover:border-orange-400/50', glowColor: '#FF6B35' },
  'pdf-protect': { graphic: <ProtectGraphic />, tagColor: 'text-blue-600 dark:text-blue-400', accentBorder: 'hover:border-blue-500/50 dark:hover:border-blue-400/50', glowColor: '#2563EB' },
  'pdf-merge': { graphic: <MergeGraphic />, tagColor: 'text-purple-600 dark:text-purple-400', accentBorder: 'hover:border-purple-500/50 dark:hover:border-purple-400/50', glowColor: '#8B5CF6' },
  'pdf-page-numbers': { graphic: <PaginateGraphic />, tagColor: 'text-emerald-600 dark:text-emerald-400', accentBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-400/50', glowColor: '#10B981' },
  'pdf-watermark': { graphic: <WatermarkGraphic />, tagColor: 'text-amber-600 dark:text-amber-400', accentBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/50', glowColor: '#F59E0B' },
  'pdf-split': { graphic: <SplitGraphic />, tagColor: 'text-rose-600 dark:text-rose-400', accentBorder: 'hover:border-rose-500/50 dark:hover:border-rose-400/50', glowColor: '#F43F5E' },
  'pdf-rotate': { graphic: <RotatePdfGraphic />, tagColor: 'text-cyan-600 dark:text-cyan-400', accentBorder: 'hover:border-cyan-500/50 dark:hover:border-cyan-400/50', glowColor: '#06B6D4' },
  'pdf-to-pdfa': { graphic: <ProtectGraphic />, tagColor: 'text-teal-600 dark:text-teal-400', accentBorder: 'hover:border-teal-500/50 dark:hover:border-teal-400/50', glowColor: '#0D9488' },
  'pdf-to-image': { graphic: <RotatePdfGraphic />, tagColor: 'text-emerald-600 dark:text-emerald-400', accentBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-400/50', glowColor: '#10B981' },

  // ─── WORD & OFFICE SUITE ───
  'word-to-pdf': { graphic: <WordDocGraphic />, tagColor: 'text-blue-600 dark:text-blue-400', accentBorder: 'hover:border-blue-500/50 dark:hover:border-blue-400/50', glowColor: '#185ABD' },
  'pdf-to-word': { graphic: <WordDocGraphic />, tagColor: 'text-blue-600 dark:text-blue-400', accentBorder: 'hover:border-blue-500/50 dark:hover:border-blue-400/50', glowColor: '#185ABD' },
  'txt-to-docx': { graphic: <WordDocGraphic />, tagColor: 'text-blue-600 dark:text-blue-400', accentBorder: 'hover:border-blue-500/50 dark:hover:border-blue-400/50', glowColor: '#185ABD' },
  'word-to-markdown': { graphic: <MarkdownGraphic />, tagColor: 'text-purple-600 dark:text-purple-400', accentBorder: 'hover:border-purple-500/50 dark:hover:border-purple-400/50', glowColor: '#8B5CF6' },
  'word-to-text': { graphic: <TextDocGraphic />, tagColor: 'text-zinc-600 dark:text-zinc-400', accentBorder: 'hover:border-zinc-500/50 dark:hover:border-zinc-400/50', glowColor: '#71717A' },
  'word-to-epub': { graphic: <EpubBookGraphic />, tagColor: 'text-amber-600 dark:text-amber-400', accentBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/50', glowColor: '#D97706' },
  'word-to-html': { graphic: <HtmlCodeGraphic />, tagColor: 'text-orange-600 dark:text-orange-400', accentBorder: 'hover:border-orange-500/50 dark:hover:border-orange-400/50', glowColor: '#EA580C' },
  'odt-to-pdf': { graphic: <WordDocGraphic />, tagColor: 'text-sky-600 dark:text-sky-400', accentBorder: 'hover:border-sky-500/50 dark:hover:border-sky-400/50', glowColor: '#0284C7' },
  'rtf-to-pdf': { graphic: <TextDocGraphic />, tagColor: 'text-indigo-600 dark:text-indigo-400', accentBorder: 'hover:border-indigo-500/50 dark:hover:border-indigo-400/50', glowColor: '#4F46E5' },

  // ─── EXCEL & TABULAR CONTINUUM ───
  'excel-to-pdf': { graphic: <ExcelSheetGraphic />, tagColor: 'text-emerald-600 dark:text-emerald-400', accentBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-400/50', glowColor: '#107C41' },
  'excel-to-csv': { graphic: <CsvTableGraphic />, tagColor: 'text-emerald-600 dark:text-emerald-400', accentBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-400/50', glowColor: '#107C41' },
  'csv-to-excel': { graphic: <ExcelSheetGraphic />, tagColor: 'text-emerald-600 dark:text-emerald-400', accentBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-400/50', glowColor: '#107C41' },
  'csv-to-json': { graphic: <CsvTableGraphic />, tagColor: 'text-cyan-600 dark:text-cyan-400', accentBorder: 'hover:border-cyan-500/50 dark:hover:border-cyan-400/50', glowColor: '#0EA5E9' },
  'pdf-to-excel': { graphic: <ExcelSheetGraphic />, tagColor: 'text-emerald-600 dark:text-emerald-400', accentBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-400/50', glowColor: '#107C41' },

  // ─── JSON, CODE & MARKDOWN CONTINUUM ───
  'json-to-csv': { graphic: <JsonTreeGraphic />, tagColor: 'text-amber-600 dark:text-amber-400', accentBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/50', glowColor: '#F59E0B' },
  'json-formatter': { graphic: <JsonTreeGraphic />, tagColor: 'text-amber-600 dark:text-amber-400', accentBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/50', glowColor: '#F59E0B' },
  'markdown-to-pdf': { graphic: <MarkdownGraphic />, tagColor: 'text-purple-600 dark:text-purple-400', accentBorder: 'hover:border-purple-500/50 dark:hover:border-purple-400/50', glowColor: '#8B5CF6' },
  'markdown-to-docx': { graphic: <WordDocGraphic />, tagColor: 'text-blue-600 dark:text-blue-400', accentBorder: 'hover:border-blue-500/50 dark:hover:border-blue-400/50', glowColor: '#185ABD' },
  'pdf-to-markdown': { graphic: <MarkdownGraphic />, tagColor: 'text-purple-600 dark:text-purple-400', accentBorder: 'hover:border-purple-500/50 dark:hover:border-purple-400/50', glowColor: '#8B5CF6' },

  // ─── TEXT & ANALYTICS BESPOKE PACK (NEW DEDICATED ARTWORKS) ───
  'txt-to-pdf': { graphic: <TxtToPdfGraphic />, tagColor: 'text-red-600 dark:text-red-400', accentBorder: 'hover:border-red-500/50 dark:hover:border-red-400/50', glowColor: '#DC2626' },
  'pdf-to-text': { graphic: <TextDocGraphic />, tagColor: 'text-zinc-600 dark:text-zinc-400', accentBorder: 'hover:border-zinc-500/50 dark:hover:border-zinc-400/50', glowColor: '#71717A' },
  'word-counter': { graphic: <WordCounterGraphic />, tagColor: 'text-emerald-600 dark:text-emerald-400', accentBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-400/50', glowColor: '#10B981' },
  'ai-text-scrubber': { graphic: <AiScrubberGraphic />, tagColor: 'text-purple-600 dark:text-purple-400', accentBorder: 'hover:border-purple-500/50 dark:hover:border-purple-400/50', glowColor: '#8B5CF6' },
  'diff-checker': { graphic: <DiffCheckerGraphic />, tagColor: 'text-indigo-600 dark:text-indigo-400', accentBorder: 'hover:border-indigo-500/50 dark:hover:border-indigo-400/50', glowColor: '#6366F1' },
  'base64': { graphic: <TextDocGraphic />, tagColor: 'text-violet-600 dark:text-violet-400', accentBorder: 'hover:border-violet-500/50 dark:hover:border-violet-400/50', glowColor: '#8B5CF6' },
  'metadata-cleaner': { graphic: <MetadataCleanGraphic />, tagColor: 'text-teal-600 dark:text-teal-400', accentBorder: 'hover:border-teal-500/50 dark:hover:border-teal-400/50', glowColor: '#0D9488' },

  // ─── IMAGE BESPOKE PACK (ZERO GENERIC FALLBACKS) ───
  'image-compress': { graphic: <ImageCompressGraphic />, tagColor: 'text-orange-600 dark:text-orange-400', accentBorder: 'hover:border-orange-500/50 dark:hover:border-orange-400/50', glowColor: '#F97316' },
  'image-resize': { graphic: <ImageResizeGraphic />, tagColor: 'text-cyan-600 dark:text-cyan-400', accentBorder: 'hover:border-cyan-500/50 dark:hover:border-cyan-400/50', glowColor: '#06B6D4' },
  'image-crop': { graphic: <ImageCropGraphic />, tagColor: 'text-amber-600 dark:text-amber-400', accentBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/50', glowColor: '#F59E0B' },
  'background-remover': { graphic: <BackgroundRemoverGraphic />, tagColor: 'text-pink-600 dark:text-pink-400', accentBorder: 'hover:border-pink-500/50 dark:hover:border-pink-400/50', glowColor: '#EC4899' },
  'watermark-image': { graphic: <ImageWatermarkGraphic />, tagColor: 'text-amber-600 dark:text-amber-400', accentBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/50', glowColor: '#D97706' },
  'image-to-pdf': { graphic: <ImageToPdfGraphic />, tagColor: 'text-rose-600 dark:text-rose-400', accentBorder: 'hover:border-rose-500/50 dark:hover:border-rose-400/50', glowColor: '#E11D48' },
  'image-converter': { graphic: <ImageCompressGraphic />, tagColor: 'text-violet-600 dark:text-violet-400', accentBorder: 'hover:border-violet-500/50 dark:hover:border-violet-400/50', glowColor: '#7C3AED' },

  // ─── EPUB CONTINUUM ───
  'epub-to-pdf': { graphic: <EpubBookGraphic />, tagColor: 'text-amber-600 dark:text-amber-400', accentBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/50', glowColor: '#D97706' },
  'epub-to-word': { graphic: <WordDocGraphic />, tagColor: 'text-blue-600 dark:text-blue-400', accentBorder: 'hover:border-blue-500/50 dark:hover:border-blue-400/50', glowColor: '#185ABD' },
  'pdf-to-epub': { graphic: <EpubBookGraphic />, tagColor: 'text-amber-600 dark:text-amber-400', accentBorder: 'hover:border-amber-500/50 dark:hover:border-amber-400/50', glowColor: '#D97706' },

  // ─── HTML CONTINUUM ───
  'html-to-pdf': { graphic: <HtmlCodeGraphic />, tagColor: 'text-orange-600 dark:text-orange-400', accentBorder: 'hover:border-orange-500/50 dark:hover:border-orange-400/50', glowColor: '#EA580C' },
  'html-to-word': { graphic: <WordDocGraphic />, tagColor: 'text-blue-600 dark:text-blue-400', accentBorder: 'hover:border-blue-500/50 dark:hover:border-blue-400/50', glowColor: '#185ABD' },
  'html-to-markdown': { graphic: <MarkdownGraphic />, tagColor: 'text-purple-600 dark:text-purple-400', accentBorder: 'hover:border-purple-500/50 dark:hover:border-purple-400/50', glowColor: '#8B5CF6' },
  'pdf-to-html': { graphic: <HtmlCodeGraphic />, tagColor: 'text-orange-600 dark:text-orange-400', accentBorder: 'hover:border-orange-500/50 dark:hover:border-orange-400/50', glowColor: '#EA580C' },

  // ─── PRESENTATION CONTINUUM (PPTX) ───
  'pptx-to-pdf': { graphic: <PptxSlideGraphic />, tagColor: 'text-rose-600 dark:text-rose-400', accentBorder: 'hover:border-rose-500/50 dark:hover:border-rose-400/50', glowColor: '#E11D48' },
  'pdf-to-pptx': { graphic: <PptxSlideGraphic />, tagColor: 'text-rose-600 dark:text-rose-400', accentBorder: 'hover:border-rose-500/50 dark:hover:border-rose-400/50', glowColor: '#E11D48' },
  'pptx-to-images': { graphic: <PptxSlideGraphic />, tagColor: 'text-rose-600 dark:text-rose-400', accentBorder: 'hover:border-rose-500/50 dark:hover:border-rose-400/50', glowColor: '#E11D48' },
};

const DEFAULT_VISUAL: ActionVisualConfig = {
  graphic: <WordDocGraphic />,
  tagColor: 'text-blue-600 dark:text-blue-400',
  accentBorder: 'hover:border-blue-500/50 dark:hover:border-blue-400/50',
  glowColor: '#185ABD',
};

export function getActionVisual(actionId: string): ActionVisualConfig {
  return VISUAL_REGISTRY[actionId] ?? DEFAULT_VISUAL;
}
