import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { useToast } from '@/hooks/use-toast';
import { downloadBlob } from '@/lib/download';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createPdfToTextEngine,
} from '@/engine/engines/pdf-to-text-engine';
import {
  getSourceFormat,
  getTargetFormat,
  type PdfToTextExecuteOptions,
} from '@/lib/pdf-to-text-logic';
import {
  TextPreviewDialog,
  DocumentNextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import {
  PdfToTextScenes,
  PdfToTextOptionsComponent,
} from '@/components/pdf-to-text';

export default function PdfToText() {
  const { t, isFr } = useLocale();
  const { toast } = useToast();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const options = useMemo<PdfToTextExecuteOptions>(() => ({}), []);
  const [isDragging, setIsDragging] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [extractedText, setExtractedText] = useState<string>('');

  const engine = useMemo(
    () =>
      createPdfToTextEngine({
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
    toolSlug: 'pdf-to-text',
    category: 'documents',
    autoConsumeHandoff: true,
    onError: (err) => {
      toast({
        title: isFr ? "Erreur d'extraction" : 'Extraction Error',
        description: typeof err === 'string' ? err : err.message,
        variant: 'destructive',
      });
    },
  });

  // Extract raw text from result blob for preview dialog and quick-copy
  useEffect(() => {
    if (result?.data) {
      result.data
        .text()
        .then((text) => setExtractedText(text))
        .catch(() => setExtractedText(''));
    } else {
      setExtractedText('');
    }
  }, [result]);

  const handleReset = useCallback(() => {
    baseReset();
    setIsDragging(false);
    setIsPreviewOpen(false);
    setIsNextActionOpen(false);
    setExtractedText('');
  }, [baseReset]);

  const handleDownload = useCallback(() => {
    if (result?.data) {
      downloadBlob(result.data, result.filename ?? 'document.txt');
      setTimeout(() => {
        setIsNextActionOpen(true);
      }, 450);
    }
  }, [result]);

  const title = (t as any).tools?.['pdf-to-text']?.title ?? (isFr ? 'PDF en Texte' : 'PDF to Text');
  const desc =
    (t as any).tools?.['pdf-to-text']?.description ??
    (isFr
      ? 'Extrayez le texte brut de vos documents PDF de manière propre et rapide.'
      : 'Extract clean, editable plain text from PDF documents.');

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
          currentSlug="pdf-to-text"
          isFr={isFr}
          getCurrentFile={() => inputFile ?? undefined}
          fallbackTitle={title}
        />
      }
      description={desc}
      seoSlug="pdf-to-text"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <PdfToTextScenes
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
              <PdfToTextOptionsComponent
                isFr={isFr}
                file={inputFile}
                stagedFile={inputFile}
              />
            }
            onConvert={handleExecute}
            onReset={handleReset}
            result={result}
            extractedText={extractedText}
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
              filename={result.filename ?? 'document.txt'}
              text={extractedText}
              formatTag="TXT · UTF-8"
              onDownload={handleDownload}
              downloadLabel={isFr ? 'Télécharger' : 'Download'}
            />
          )}

          {/* Continuum Modal */}
          <DocumentNextActionModal
            toolId="pdf-to-text"
            isOpen={isNextActionOpen}
            onClose={() => setIsNextActionOpen(false)}
            resultBlob={result?.data}
            resultFilename={result?.filename}
            formatType="txt"
          />
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
