import { useState, useMemo, useCallback } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ReciprocalTitle,
  NextActionModal,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createTxtToPdfEngine } from '@/engine/engines/txt-to-pdf-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateTxtFile,
  openPdfPreview,
  defaultTxtToPdfOptions,
  type TxtToPdfOptions as ConversionOptions,
  type TxtToPdfMode,
} from '@/lib/txt-to-pdf-logic';
import {
  TxtToPdfModeSelector,
  TxtToPdfOptions,
  TxtToPdfScenes,
} from '@/components/txt-to-pdf';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';

export default function TxtToPdf() {
  const { t, isFr } = useLocale();
  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(), []);

  const [mode, setMode] = useState<TxtToPdfMode>('upload');
  const [textInput, setTextInput] = useState('');
  const [pastedFile, setPastedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const [options, setOptions] = useState<ConversionOptions>(defaultTxtToPdfOptions);

  const engine = useMemo(
    () =>
      createTxtToPdfEngine({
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
    toolSlug: 'txt-to-pdf',
    category: 'documents',
    acceptedMimeTypes: ['.txt', '.text', '.log', '.conf', '.ini', '.asc', 'text/plain'],
    maxFileSizeBytes: 2 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const activeStagedFile = mode === 'paste' ? pastedFile : inputFile;
  const isCompleted = Boolean(result);
  const isStaged = (Boolean(inputFile) || Boolean(pastedFile)) && !isCompleted;

  const handleFileSelected = useCallback(
    (selected: File) => {
      const validation = validateTxtFile(selected, isFr);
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
    if (!textInput.trim()) return;
    const blob = new Blob([textInput], { type: 'text/plain;charset=utf-8' });
    const virtualFile = new File([blob], isFr ? 'texte-saisi.txt' : 'pasted-text.txt', { type: 'text/plain' });
    setPastedFile(virtualFile);
    handleFileSelect(virtualFile);
  }, [textInput, handleFileSelect, isFr]);

  const handleConvert = useCallback(() => {
    handleExecute();
  }, [handleExecute]);

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    setPastedFile(null);
    if (mode === 'upload') {
      setTextInput('');
    }
    setIsNextActionOpen(false);
  }, [handleWorkflowReset, mode]);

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
    (t as any).tools?.['txt-to-pdf']?.title ??
    (isFr ? 'Texte en PDF' : 'Text to PDF');
  const pageDesc =
    (t as any).tools?.['txt-to-pdf']?.description ??
    (isFr
      ? 'Convertissez vos fichiers texte ou extraits en documents PDF haute fidélité.'
      : 'Convert plain text files or snippets into clean, paginated PDF documents.');

  return (
    <ToolPageLayout
      breadcrumb={[
        (t as any).nav?.breadcrumb?.home ?? 'Home',
        (t as any).nav?.breadcrumb?.documents ?? 'Documents',
        pageTitle,
      ]}
      title={
        <ReciprocalTitle
          currentSlug="txt-to-pdf"
          isFr={isFr}
          getCurrentFile={() => activeStagedFile}
          getCurrentText={() => textInput}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="txt-to-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!isStaged && !isCompleted && !isProcessing && (
            <div className="mb-6">
              <TxtToPdfModeSelector
                mode={mode}
                onModeChange={(m) => {
                  setMode(m);
                  handleReset();
                }}
                uploadLabel={isFr ? 'Importer un fichier (.txt)' : 'Upload file (.txt)'}
                pasteLabel={isFr ? 'Saisir ou coller du texte' : 'Type or paste text'}
              />
            </div>
          )}

          <TxtToPdfScenes
            mode={mode}
            isStaged={isStaged}
            isCompleted={isCompleted}
            isProcessing={isProcessing}
            sourceFormat={sourceFormat}
            targetFormat={targetFormat}
            stagedFile={activeStagedFile}
            textInput={textInput}
            onTextInputChange={setTextInput}
            onSubmitPaste={handleSubmitPaste}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileSelected={handleFileSelected}
            optionsSlot={
              <TxtToPdfOptions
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
            toolId="txt-to-pdf"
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
