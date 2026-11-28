import { useState, useMemo, useCallback, useEffect } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ReciprocalTitle,
  TextPreviewDialog,
  DocumentNextActionModal,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createHtmlToMarkdownEngine,
  type HtmlToMarkdownExecuteOptions,
} from '@/engine/engines/html-to-markdown-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateHtmlInputFile,
  type HtmlToMarkdownOptions as ConversionOptions,
} from '@/lib/html-to-markdown-logic';
import {
  HtmlToMarkdownModeSelector,
  HtmlToMarkdownOptions,
  HtmlToMarkdownScenes,
} from '@/components/html-to-markdown';
import { consumeHandoffFile } from '@/lib/file-handoff';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';

export default function HtmlToMarkdown() {
  const { t, isFr } = useLocale();
  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const [mode, setMode] = useState<'upload' | 'paste'>('upload');
  const [htmlInput, setHtmlInput] = useState('');
  const [pastedFile, setPastedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const [options, setOptions] = useState<ConversionOptions>({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
    strongDelimiter: '**',
    gfmTables: true,
    strikethrough: true,
  });

  const engine = useMemo(
    () =>
      createHtmlToMarkdownEngine({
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
    toolSlug: 'html-to-markdown',
    category: 'documents',
    acceptedMimeTypes: ['.html', '.htm', '.xhtml', 'text/html', 'application/xhtml+xml'],
    maxFileSizeBytes: 20 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const activeStagedFile = mode === 'paste' ? pastedFile : inputFile;
  const isCompleted = Boolean(result);
  const isStaged = (Boolean(inputFile) || Boolean(pastedFile)) && !isCompleted;

  const handleFileSelected = useCallback(
    (selected: File) => {
      const validation = validateHtmlInputFile(selected, isFr);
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
    setPreviewOpen(false);
    setIsNextActionOpen(false);
  }, [handleWorkflowReset]);

  const handleDownload = useCallback(() => {
    if (result?.data && result?.filename) {
      downloadBlob(result.data, result.filename);
    }
  }, [result]);

  const textOutput = (result?.metadata?.textOutput as string) || '';
  const pageTitle = (t as any).tools?.['html-to-markdown']?.title ?? (isFr ? 'HTML en Markdown' : 'HTML to Markdown');
  const pageDesc =
    (t as any).tools?.['html-to-markdown']?.description ??
    (isFr
      ? 'Convertissez vos pages et balises HTML en syntaxe Markdown épurée (.md) directement dans votre navigateur.'
      : 'Convert HTML content to clean, readable Markdown format in your browser.');

  return (
    <ToolPageLayout
      breadcrumb={[(t as any).nav?.breadcrumb?.home ?? 'Home', (t as any).nav?.breadcrumb?.documents ?? 'Documents', pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="html-to-markdown"
          isFr={isFr}
          getCurrentFile={() => activeStagedFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="html-to-markdown"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!isStaged && !isCompleted && !isProcessing && (
            <HtmlToMarkdownModeSelector
              mode={mode}
              onModeChange={(m) => {
                setMode(m);
                handleReset();
              }}
              uploadLabel={isFr ? 'Importer un fichier (.html)' : 'Upload file (.html)'}
              pasteLabel={isFr ? 'Coller du code HTML' : 'Paste HTML code'}
            />
          )}

          <HtmlToMarkdownScenes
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
              <HtmlToMarkdownOptions
                options={options}
                onOptionsChange={setOptions}
                isFr={isFr}
              />
            }
            onConvert={handleConvert}
            onReset={handleReset}
            result={result}
            onDownload={handleDownload}
            onOpenPreview={() => setPreviewOpen(true)}
            onOpenNextAction={() => setIsNextActionOpen(true)}
            textOutput={textOutput}
            isFr={isFr}
          />

          {result && (
            <TextPreviewDialog
              open={previewOpen}
              onOpenChange={setPreviewOpen}
              filename={result.filename}
              text={textOutput}
              onDownload={handleDownload}
              downloadLabel={isFr ? 'Télécharger le fichier Markdown' : 'Download Markdown file'}
              copyLabel={isFr ? 'Copier le Markdown' : 'Copy Markdown'}
              copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              formatTag="Markdown · UTF-8"
            />
          )}

          <DocumentNextActionModal
            toolId="html-to-markdown"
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
