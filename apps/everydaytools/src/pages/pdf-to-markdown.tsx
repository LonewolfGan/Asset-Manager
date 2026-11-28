import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { useToast } from '@/hooks/use-toast';
import { downloadBlob } from '@/lib/download';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createPdfToMarkdownEngine,
} from '@/engine/engines/pdf-to-markdown-engine';
import {
  getSourceFormat,
  getTargetFormat,
  type PdfToMarkdownExecuteOptions,
} from '@/lib/pdf-to-markdown-logic';
import {
  TextPreviewDialog,
  DocumentNextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import {
  PdfToMarkdownScenes,
  PdfToMarkdownOptionsComponent,
} from '@/components/pdf-to-markdown';

export default function PdfToMarkdown() {
  const { t, isFr } = useLocale();
  const { toast } = useToast();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const options = useMemo<PdfToMarkdownExecuteOptions>(() => ({}), []);
  const [isDragging, setIsDragging] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [extractedMarkdown, setExtractedMarkdown] = useState<string>('');

  const engine = useMemo(
    () =>
      createPdfToMarkdownEngine({
        ...options,
        isFr,
      }),
    [options, isFr]
  );

  const {
    inputFile,
    result,
    isProcessing,
    handleFileSelect,
    handleExecute,
    handleReset: baseReset,
  } = useToolWorkflow<File, Blob>({
    engine,
    acceptedMimeTypes: ['application/pdf', '.pdf'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    toolSlug: 'pdf-to-markdown',
    category: 'documents',
    autoConsumeHandoff: true,
    onError: (err) => {
      toast({
        title: isFr ? 'Erreur de conversion' : 'Conversion Error',
        description: typeof err === 'string' ? err : err.message,
        variant: 'destructive',
      });
    },
  });

  // Extract raw markdown from result blob for preview dialog and quick-copy
  useEffect(() => {
    let isCancelled = false;
    if (result?.data) {
      result.data
        .text()
        .then((text) => {
          if (!isCancelled) setExtractedMarkdown(text);
        })
        .catch(() => {
          if (!isCancelled) setExtractedMarkdown('');
        });
    } else {
      setExtractedMarkdown('');
    }
    return () => {
      isCancelled = true;
    };
  }, [result]);

  const handleReset = useCallback(() => {
    baseReset();
    setIsDragging(false);
    setIsPreviewOpen(false);
    setIsNextActionOpen(false);
    setExtractedMarkdown('');
  }, [baseReset]);

  const handleDownload = useCallback(() => {
    if (result?.data) {
      downloadBlob(result.data, result.filename ?? 'document.md');
      setTimeout(() => {
        setIsNextActionOpen(true);
      }, 450);
    }
  }, [result]);

  const title = (t as any).tools?.['pdf-to-markdown']?.title ?? (isFr ? 'PDF en Markdown' : 'PDF to Markdown');
  const desc =
    (t as any).tools?.['pdf-to-markdown']?.description ??
    (isFr
      ? 'Convertissez vos documents PDF en fichiers Markdown structurés (GFM) avec tableaux et titres.'
      : 'Convert PDF documents into structured Markdown files (GFM) preserving tables and headings.');

  const isStaged = Boolean(inputFile && !result);
  const isCompleted = Boolean(result);

  return (
    <ToolPageLayout
      breadcrumb={[
        (t as any).nav?.breadcrumb?.home ?? 'Home',
        (t as any).nav?.breadcrumb?.pdf ?? 'PDF',
        title,
      ]}
      title={
        <ReciprocalTitle
          currentSlug="pdf-to-markdown"
          isFr={isFr}
          getCurrentFile={() => inputFile ?? undefined}
          fallbackTitle={title}
        />
      }
      description={desc}
      seoSlug="pdf-to-markdown"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <PdfToMarkdownScenes
            isStaged={isStaged}
            isCompleted={isCompleted}
            isProcessing={isProcessing}
            sourceFormat={sourceFormat}
            targetFormat={targetFormat}
            stagedFile={inputFile}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileSelected={handleFileSelect}
            optionsSlot={
              <PdfToMarkdownOptionsComponent
                isFr={isFr}
                file={inputFile}
                stagedFile={inputFile}
              />
            }
            onConvert={handleExecute}
            onReset={handleReset}
            result={result}
            extractedMarkdown={extractedMarkdown}
            onDownload={handleDownload}
            onOpenPreview={() => setIsPreviewOpen(true)}
            onOpenNextActions={() => setIsNextActionOpen(true)}
            isFr={isFr}
          />

          {/* Text Preview Dialog Modal */}
          {result && (
            <TextPreviewDialog
              open={isPreviewOpen}
              onOpenChange={setIsPreviewOpen}
              filename={result.filename ?? 'document.md'}
              text={extractedMarkdown}
              formatTag="MD · GFM"
              onDownload={handleDownload}
              downloadLabel={isFr ? 'Télécharger' : 'Download'}
            />
          )}

          {/* Continuum Modal */}
          <DocumentNextActionModal
            toolId="pdf-to-markdown"
            isOpen={isNextActionOpen}
            onClose={() => setIsNextActionOpen(false)}
            resultBlob={result?.data}
            resultFilename={result?.filename}
            formatType="md"
          />
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
