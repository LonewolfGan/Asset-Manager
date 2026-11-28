import { useState, useMemo, useCallback } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ReciprocalTitle,
  NextActionModal,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createHtmlToPdfEngine } from '@/engine/engines/html-to-pdf-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateHtmlFile,
  openPdfPreview,
  type HtmlToPdfOptions as ConversionOptions,
  type HtmlToPdfMode,
} from '@/lib/html-to-pdf-logic';
import {
  HtmlToPdfModeSelector,
  HtmlToPdfOptions,
  HtmlToPdfScenes,
} from '@/components/html-to-pdf';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';

export default function HtmlToPdf() {
  const { t, isFr } = useLocale();
  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(), []);

  const [mode, setMode] = useState<HtmlToPdfMode>('upload');
  const [htmlInput, setHtmlInput] = useState('');
  const [pastedFile, setPastedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const [options, setOptions] = useState<ConversionOptions>({
    paperSize: 'A4',
    orientation: 'portrait',
    margin: 'normal',
    printBackground: true,
  });

  const engine = useMemo(
    () =>
      createHtmlToPdfEngine({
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
    toolSlug: 'html-to-pdf',
    category: 'documents',
    acceptedMimeTypes: ['.html', '.htm', '.xhtml', 'text/html', 'application/xhtml+xml', 'text/plain'],
    maxFileSizeBytes: 2 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const activeStagedFile = mode === 'paste' ? pastedFile : inputFile;
  const isCompleted = Boolean(result);
  const isStaged = (Boolean(inputFile) || Boolean(pastedFile)) && !isCompleted;

  const handleFileSelected = useCallback(
    (selected: File) => {
      const validation = validateHtmlFile(selected, isFr);
      if (!validation.isValid) {
        toast({
          title: isFr ? 'Format ou taille invalide' : 'Invalid format or size',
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
    if (!htmlInput.trim()) return;
    const blob = new Blob([htmlInput], { type: 'text/html;charset=utf-8' });
    const virtualFile = new File([blob], 'snippet.html', { type: 'text/html' });
    setPastedFile(virtualFile);
    handleFileSelect(virtualFile);
  }, [htmlInput, handleFileSelect]);

  const handleConvert = useCallback(() => {
    handleExecute();
  }, [handleExecute]);

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    setPastedFile(null);
    setHtmlInput('');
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
    (t as any).tools?.['html-to-pdf']?.title ??
    (isFr ? 'HTML en PDF' : 'HTML to PDF');
  const pageDesc =
    (t as any).tools?.['html-to-pdf']?.description ??
    (isFr
      ? 'Convertissez vos documents et extraits HTML en documents PDF haute fidélité.'
      : 'Convert HTML snippets or files into structured, printable PDF documents.');

  return (
    <ToolPageLayout
      breadcrumb={[
        (t as any).nav?.breadcrumb?.home ?? 'Home',
        (t as any).nav?.breadcrumb?.documents ?? 'Documents',
        pageTitle,
      ]}
      title={
        <ReciprocalTitle
          currentSlug="html-to-pdf"
          isFr={isFr}
          getCurrentFile={() => activeStagedFile}
          getCurrentText={() => htmlInput}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="html-to-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!isStaged && !isCompleted && !isProcessing && (
            <HtmlToPdfModeSelector
              mode={mode}
              onModeChange={(m) => {
                setMode(m);
                handleReset();
              }}
              uploadLabel={isFr ? 'Importer un fichier (.html)' : 'Upload file (.html)'}
              pasteLabel={isFr ? 'Coller du code HTML' : 'Paste HTML code'}
            />
          )}

          <HtmlToPdfScenes
            mode={mode}
            isStaged={isStaged}
            isCompleted={isCompleted}
            isProcessing={isProcessing}
            sourceFormat={sourceFormat}
            targetFormat={targetFormat}
            stagedFile={activeStagedFile}
            htmlInput={htmlInput}
            onHtmlInputChange={setHtmlInput}
            onSubmitPaste={handleSubmitPaste}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileSelected={handleFileSelected}
            optionsSlot={
              <HtmlToPdfOptions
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
            toolId="html-to-pdf"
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
