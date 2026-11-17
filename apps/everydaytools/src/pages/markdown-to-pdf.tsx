import { useState, useMemo, useCallback } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ReciprocalTitle,
  NextActionModal,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createMarkdownToPdfEngine,
} from '@/engine/engines/markdown-to-pdf-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateMarkdownFile,
  openPdfPreview,
  type MarkdownToPdfOptions as ConversionOptions,
  type MarkdownToPdfMode,
} from '@/lib/markdown-to-pdf-logic';
import {
  MarkdownToPdfModeSelector,
  MarkdownToPdfOptions,
  MarkdownToPdfScenes,
} from '@/components/markdown-to-pdf';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';

export default function MarkdownToPdf() {
  const { t, isFr } = useLocale();
  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(), []);

  const [mode, setMode] = useState<MarkdownToPdfMode>('upload');
  const [markdownInput, setMarkdownInput] = useState('');
  const [pastedFile, setPastedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const [options, setOptions] = useState<ConversionOptions>({
    theme: 'github',
    paperSize: 'A4',
    orientation: 'portrait',
    margin: 'normal',
  });

  const engine = useMemo(
    () =>
      createMarkdownToPdfEngine({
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
    handleReset: handleWorkflowReset,
  } = useToolWorkflow<File, Blob>({
    engine,
    toolSlug: 'markdown-to-pdf',
    category: 'documents',
    acceptedMimeTypes: ['.md', '.markdown', '.txt', 'text/markdown', 'text/plain'],
    maxFileSizeBytes: 2 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const activeStagedFile = mode === 'paste' ? pastedFile : inputFile;
  const isCompleted = Boolean(result);
  const isStaged = (Boolean(inputFile) || Boolean(pastedFile)) && !isCompleted;

  const handleFileSelected = useCallback(
    (selected: File) => {
      const validation = validateMarkdownFile(selected, isFr);
      if (!validation.isValid) {
        toast({
          title: isFr ? 'Format non valide' : 'Invalid format',
          description: validation.error,
          variant: 'destructive',
        });
        return;
      }
      setPastedFile(null);
      setMode('upload');
      handleFileSelect(selected);
    },
    [handleFileSelect, isFr]
  );

  const handleSubmitPaste = useCallback(() => {
    if (!markdownInput.trim()) return;
    const blob = new Blob([markdownInput], { type: 'text/markdown;charset=utf-8' });
    const virtualFile = new File([blob], 'snippet.md', { type: 'text/markdown' });
    setPastedFile(virtualFile);
    handleFileSelect(virtualFile);
  }, [markdownInput, handleFileSelect]);

  const handleConvert = useCallback(() => {
    handleExecute();
  }, [handleExecute]);

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    setPastedFile(null);
    setMarkdownInput('');
    setIsNextActionOpen(false);
  }, [handleWorkflowReset]);

  const handleDownload = useCallback(() => {
    if (result?.data && result?.filename) {
      downloadBlob(result.data, result.filename);
      setIsNextActionOpen(true);
    }
  }, [result]);

  const handleOpenPreview = useCallback(() => {
    if (result?.data) {
      openPdfPreview(result.data);
    }
  }, [result]);

  const pageTitle =
    (t as any).tools?.['markdown-to-pdf']?.title ??
    (isFr ? 'Markdown en PDF' : 'Markdown to PDF');
  const pageDesc =
    (t as any).tools?.['markdown-to-pdf']?.description ??
    (isFr
      ? 'Convertissez vos documents Markdown (.md) ou texte en un document PDF haute fidélité.'
      : 'Convert Markdown (.md) or text files into an elegant, formatted PDF document.');

  return (
    <ToolPageLayout
      breadcrumb={[
        (t as any).nav?.breadcrumb?.home ?? 'Home',
        (t as any).nav?.breadcrumb?.documents ?? 'Documents',
        pageTitle,
      ]}
      title={
        <ReciprocalTitle
          currentSlug="markdown-to-pdf"
          isFr={isFr}
          getCurrentFile={() => activeStagedFile}
          getCurrentText={() => markdownInput}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="markdown-to-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!isStaged && !isCompleted && !isProcessing && (
            <MarkdownToPdfModeSelector
              mode={mode}
              onModeChange={(m) => {
                setMode(m);
                handleReset();
              }}
              uploadLabel={isFr ? 'Importer un fichier (.md)' : 'Upload file (.md)'}
              pasteLabel={isFr ? 'Coller du Markdown' : 'Paste Markdown'}
            />
          )}

          <MarkdownToPdfScenes
            mode={mode}
            isStaged={isStaged}
            isCompleted={isCompleted}
            isProcessing={isProcessing}
            sourceFormat={sourceFormat}
            targetFormat={targetFormat}
            stagedFile={activeStagedFile}
            markdownInput={markdownInput}
            onMarkdownInputChange={setMarkdownInput}
            onSubmitPaste={handleSubmitPaste}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileSelected={handleFileSelected}
            optionsSlot={
              <MarkdownToPdfOptions
                options={options}
                onOptionsChange={setOptions}
                isFr={isFr}
              />
            }
            onConvert={handleConvert}
            onReset={handleReset}
            result={result}
            onDownload={handleDownload}
            onOpenPreview={handleOpenPreview}
            onOpenNextActions={() => setIsNextActionOpen(true)}
            isFr={isFr}
          />

          <NextActionModal
            toolId="markdown-to-pdf"
            isOpen={isNextActionOpen}
            onClose={() => setIsNextActionOpen(false)}
            resultBlob={result?.data}
            resultFilename={result?.filename}
          />
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
