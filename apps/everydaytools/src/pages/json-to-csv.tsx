import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ReciprocalTitle,
  DocumentNextActionModal,
  TextPreviewDialog,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { toast } from '@/hooks/use-toast';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import { downloadBlob } from '@/lib/download';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  getCsvFormat,
  getJsonFormat,
  validateCsvJsonFile,
  readEncodedText,
  parseCsvJsonPreview,
  resolveConvertedFilename,
  type ConversionInputMode,
} from '@/lib/csv-json-conversion-logic';
import { createJsonToCsvEngine } from '@/engine/engines/json-to-csv-engine';
import { CsvJsonModeSelector } from '@/components/csv-to-json';
import { JsonToCsvOptions, JsonToCsvScenes } from '@/components/json-to-csv';

export interface JsonToCsvProps {
  toolSlug?: string;
}

export default function JsonToCsv({
  toolSlug = 'json-to-csv',
}: JsonToCsvProps = {}) {
  const { t, isFr } = useLocale();
  const sourceFormat = useMemo(() => getJsonFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getCsvFormat(isFr), [isFr]);

  const [mode, setMode] = useState<ConversionInputMode>('upload');
  const [jsonText, setJsonText] = useState('');
  const [isPastedStaged, setIsPastedStaged] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const [delimiter, setDelimiter] = useState(',');
  const [encoding, setEncoding] = useState('utf-8');
  const [flattenNested, setFlattenNested] = useState(true);
  const [excelBom, setExcelBom] = useState(true);

  const [isDragging, setIsDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const previewData = useMemo(
    () => parseCsvJsonPreview(jsonText, 'json-to-csv', delimiter),
    [jsonText, delimiter]
  );

  const engine = useMemo(
    () =>
      createJsonToCsvEngine({
        delimiter,
        encoding,
        flattenNested,
        excelBom,
        isFr,
      }),
    [delimiter, encoding, flattenNested, excelBom, isFr]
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
    toolSlug: 'json-to-csv',
    category: 'documents',
    acceptedMimeTypes: ['.json', 'application/json', 'text/json', 'text/plain'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: false,
  });

  const stagedFile = inputFile || currentFile;
  const isStaged = (mode === 'upload' && !!stagedFile) || (mode === 'paste' && isPastedStaged && !!stagedFile);
  const isCompleted = !!result;
  const textOutput = (result?.metadata?.textOutput as string) || '';

  const validateAndSetFile = useCallback(
    async (file: File) => {
      const validation = validateCsvJsonFile(file, 'json-to-csv');
      if (!validation.valid) {
        toast({
          variant: 'destructive',
          title: validation.error === 'unsupported_format'
            ? (isFr ? 'Format non supporté' : 'Unsupported format')
            : (isFr ? 'Fichier trop volumineux' : 'File too large'),
          description: validation.error === 'unsupported_format'
            ? (isFr ? 'Veuillez sélectionner un fichier JSON (.json) valide.' : 'Please select a valid JSON (.json) file.')
            : (isFr ? 'Le fichier dépasse la taille maximale de 50 Mo.' : 'File exceeds 50 MB limit.'),
        });
        return;
      }
      try {
        const text = await readEncodedText(file, encoding);
        setJsonText(text);
        setCurrentFile(file);
        handleFileSelect(file);
      } catch {
        toast({
          variant: 'destructive',
          title: isFr ? 'Erreur de lecture' : 'Read error',
          description: isFr ? 'Impossible de lire le fichier sélectionné.' : 'Unable to read the selected file.',
        });
      }
    },
    [isFr, encoding, handleFileSelect]
  );

  useEffect(() => {
    if (!currentFile || mode !== 'upload') return;
    let cancelled = false;
    readEncodedText(currentFile, encoding)
      .then((txt) => {
        if (!cancelled) setJsonText(txt);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentFile, encoding, mode]);

  const handoffProcessedRef = useRef(false);
  useEffect(() => {
    if (handoffProcessedRef.current) return;
    const handoffFile = consumeHandoffFile();
    if (handoffFile) {
      handoffProcessedRef.current = true;
      setMode('upload');
      validateAndSetFile(handoffFile);
      return;
    }
    const textHandoff = consumeHandoffText();
    if (textHandoff) {
      handoffProcessedRef.current = true;
      setMode('paste');
      setJsonText(textHandoff);
      const virtualFile = new File([textHandoff], 'source-data.json', { type: 'application/json' });
      setCurrentFile(virtualFile);
      handleFileSelect(virtualFile);
      setIsPastedStaged(true);
    }
  }, [validateAndSetFile, handleFileSelect]);

  const handleValidatePaste = useCallback(() => {
    if (!jsonText.trim()) {
      toast({
        variant: 'destructive',
        title: isFr ? 'Contenu vide' : 'Empty content',
        description: isFr ? 'Veuillez coller des données JSON valides.' : 'Please paste valid JSON data.',
      });
      return;
    }
    const virtualFile = new File([jsonText], 'source-data.json', { type: 'application/json' });
    setCurrentFile(virtualFile);
    handleFileSelect(virtualFile);
    setIsPastedStaged(true);
  }, [jsonText, isFr, handleFileSelect]);

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    setCurrentFile(null);
    setJsonText('');
    setIsPastedStaged(false);
  }, [handleWorkflowReset]);

  const handleDownload = useCallback(() => {
    if (!result?.data) return;
    const filename = result.filename || resolveConvertedFilename(mode, stagedFile, 'json-to-csv', isFr);
    downloadBlob(result.data, filename);
  }, [result, mode, stagedFile, isFr]);

  const pageTitle = t.tools['json-to-csv']?.title ?? (isFr ? 'JSON en CSV' : 'JSON to CSV');
  const pageDesc =
    t.tools['json-to-csv']?.description ??
    (isFr
      ? 'Convertissez des objets et tableaux JSON en fichiers CSV en un clic.'
      : 'Convert JSON data structures and files into CSV format instantly.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.excelSpreadsheets, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="json-to-csv"
          isFr={isFr}
          getCurrentFile={() => stagedFile}
          getCurrentText={() => jsonText}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="json-to-csv"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!isCompleted && !isProcessing && !isStaged && (
            <CsvJsonModeSelector
              inputMode={mode}
              direction="json-to-csv"
              onSetInputMode={setMode}
              isFr={isFr}
            />
          )}

          <JsonToCsvScenes
            mode={mode}
            isStaged={isStaged}
            isCompleted={isCompleted}
            isProcessing={isProcessing}
            sourceFormat={sourceFormat}
            targetFormat={targetFormat}
            stagedFile={stagedFile}
            jsonText={jsonText}
            onJsonTextChange={setJsonText}
            onSubmitPaste={handleValidatePaste}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileSelected={validateAndSetFile}
            optionsSlot={
              <JsonToCsvOptions
                delimiter={delimiter}
                onDelimiterChange={setDelimiter}
                encoding={encoding}
                onEncodingChange={setEncoding}
                flattenNested={flattenNested}
                onFlattenNestedChange={setFlattenNested}
                excelBom={excelBom}
                onExcelBomChange={setExcelBom}
                previewData={previewData}
                isFr={isFr}
              />
            }
            onConvert={handleExecute}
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
              filename={result.filename || 'converted.csv'}
              text={textOutput}
              onDownload={handleDownload}
              downloadLabel={isFr ? 'Télécharger le fichier CSV' : 'Download CSV file'}
              copyLabel={isFr ? 'Copier le CSV' : 'Copy CSV'}
              copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              formatTag="CSV · UTF-8"
            />
          )}
        </div>

        <DocumentNextActionModal
          toolId="json-to-csv"
          isOpen={isNextActionOpen}
          onClose={() => setIsNextActionOpen(false)}
          resultBlob={result?.data}
          resultFilename={result?.filename || 'converted.csv'}
          formatType="csv"
        />
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
