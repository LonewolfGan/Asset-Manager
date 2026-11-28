import { useState, useMemo, useCallback, useEffect } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ReciprocalTitle,
  DocumentNextActionModal,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createMarkdownToDocxEngine,
  type MarkdownToDocxExecuteOptions,
} from '@/engine/engines/markdown-to-docx-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateMarkdownFile,
  type MarkdownToDocxOptions as ConversionOptions,
  type MarkdownToDocxMode,
} from '@/lib/markdown-to-docx-logic';
import {
  MarkdownToDocxModeSelector,
  MarkdownToDocxOptions,
  MarkdownToDocxScenes,
} from '@/components/markdown-to-docx';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';

export default function MarkdownToDocx() {
  const { t, isFr } = useLocale();
  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const [mode, setMode] = useState<MarkdownToDocxMode>('upload');
  const [markdownInput, setMarkdownInput] = useState('');
  const [pastedFile, setPastedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const [options, setOptions] = useState<ConversionOptions>({
    font: 'Calibri',
    fontSize: 11,
    tableBorders: true,
  });

  const engine = useMemo(
    () =>
      createMarkdownToDocxEngine({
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
    toolSlug: 'markdown-to-docx',
    category: 'documents',
    acceptedMimeTypes: ['.md', '.markdown', '.txt', 'text/markdown', 'text/plain'],
    maxFileSizeBytes: 10 * 1024 * 1024,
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
    }
  }, [result]);

  const pageTitle =
    (t as any).tools?.['markdown-to-docx']?.title ??
    (isFr ? 'Markdown en Word' : 'Markdown to Word');
  const pageDesc =
    (t as any).tools?.['markdown-to-docx']?.description ??
    (isFr
      ? 'Convertissez du Markdown en un vrai document Word.'
      : 'Convert Markdown files to Microsoft Word (.docx) format.');

  return (
    <ToolPageLayout
      breadcrumb={[
        (t as any).nav?.breadcrumb?.home ?? 'Home',
        (t as any).nav?.breadcrumb?.documents ?? 'Documents',
        pageTitle,
      ]}
      title={
        <ReciprocalTitle
          currentSlug="markdown-to-docx"
          isFr={isFr}
          getCurrentFile={() => activeStagedFile}
          getCurrentText={() => markdownInput}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="markdown-to-docx"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!isStaged && !isCompleted && !isProcessing && (
            <MarkdownToDocxModeSelector
              mode={mode}
              onModeChange={(m) => {
                setMode(m);
                handleReset();
              }}
              uploadLabel={isFr ? 'Importer un fichier (.md)' : 'Upload file (.md)'}
              pasteLabel={isFr ? 'Coller du Markdown' : 'Paste Markdown'}
            />
          )}

          <MarkdownToDocxScenes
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
              <MarkdownToDocxOptions
                options={options}
                onOptionsChange={setOptions}
                isFr={isFr}
              />
            }
            onConvert={handleConvert}
            onReset={handleReset}
            result={result}
            onDownload={handleDownload}
            onOpenNextAction={() => setIsNextActionOpen(true)}
            isFr={isFr}
          />

          <DocumentNextActionModal
            toolId="markdown-to-docx"
            isOpen={isNextActionOpen}
            onClose={() => setIsNextActionOpen(false)}
            resultBlob={result?.data}
            resultFilename={result?.filename}
            formatType="docx"
          />
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
