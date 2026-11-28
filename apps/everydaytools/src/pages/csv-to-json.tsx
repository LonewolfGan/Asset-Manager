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
  type ConversionDirection,
  type ConversionInputMode,
} from '@/lib/csv-json-conversion-logic';
import { createCsvToJsonEngine } from '@/engine/engines/csv-to-json-engine';
import {
  CsvJsonModeSelector,
  CsvToJsonOptions,
  CsvToJsonScenes,
} from '@/components/csv-to-json';
import { JsonToCsvLegacyBridge } from '@/components/csv-to-json/JsonToCsvLegacyBridge';

export interface CsvToJsonProps {
  initialDirection?: ConversionDirection;
  toolSlug?: string;
}

export default function CsvToJson({
  initialDirection = 'csv-to-json',
  toolSlug = 'csv-to-json',
}: CsvToJsonProps = {}) {
  if (toolSlug === 'json-to-csv' || initialDirection === 'json-to-csv') {
    return <JsonToCsvLegacyBridge toolSlug={toolSlug} />;
  }

  const { t, isFr } = useLocale();
  const sourceFormat = useMemo(() => getCsvFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getJsonFormat(isFr), [isFr]);

  const [mode, setMode] = useState<ConversionInputMode>('upload');
  const [csvText, setCsvText] = useState('');
  const [isPastedStaged, setIsPastedStaged] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const [delimiter, setDelimiter] = useState(',');
  const [encoding, setEncoding] = useState('utf-8');
  const [outputFormat, setOutputFormat] = useState<'array-of-objects' | '2d-array'>('array-of-objects');
  const [indentation, setIndentation] = useState(2);
  const [dynamicTyping, setDynamicTyping] = useState(true);

  const [isDragging, setIsDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const previewData = useMemo(
    () => parseCsvJsonPreview(csvText, 'csv-to-json', delimiter),
    [csvText, delimiter]
  );

  const engine = useMemo(
    () =>
      createCsvToJsonEngine({
        delimiter,
        encoding,
        outputFormat,
        indentation,
        dynamicTyping,
        isFr,
      }),
    [delimiter, encoding, outputFormat, indentation, dynamicTyping, isFr]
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
    toolSlug: 'csv-to-json',
    category: 'documents',
    acceptedMimeTypes: ['.csv', '.tsv', '.txt', 'text/csv', 'text/plain'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: false,
  });

  const stagedFile = inputFile || currentFile;
  const isStaged = (mode === 'upload' && !!stagedFile) || (mode === 'paste' && isPastedStaged && !!stagedFile);
  const isCompleted = !!result;
  const textOutput = (result?.metadata?.textOutput as string) || '';

  const validateAndSetFile = useCallback(
    async (file: File) => {
      const validation = validateCsvJsonFile(file, 'csv-to-json');
      if (!validation.valid) {
        toast({
          variant: 'destructive',
          title: validation.error === 'unsupported_format'
            ? (isFr ? 'Format non supporté' : 'Unsupported format')
            : (isFr ? 'Fichier trop volumineux' : 'File too large'),
          description: validation.error === 'unsupported_format'
            ? (isFr ? 'Veuillez sélectionner un fichier CSV (.csv) valide.' : 'Please select a valid CSV (.csv) file.')
            : (isFr ? 'Le fichier dépasse la taille maximale de 50 Mo.' : 'File exceeds 50 MB limit.'),
        });
        return;
      }
      try {
        const text = await readEncodedText(file, encoding);
        setCsvText(text);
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
        if (!cancelled) setCsvText(txt);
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
      setCsvText(textHandoff);
      const virtualFile = new File([textHandoff], 'source-data.csv', { type: 'text/csv' });
      setCurrentFile(virtualFile);
      handleFileSelect(virtualFile);
      setIsPastedStaged(true);
    }
  }, [validateAndSetFile, handleFileSelect]);

  const handleValidatePaste = useCallback(() => {
    if (!csvText.trim()) {
      toast({
        variant: 'destructive',
        title: isFr ? 'Contenu vide' : 'Empty content',
        description: isFr ? 'Veuillez coller des données CSV valides.' : 'Please paste valid CSV data.',
      });
      return;
    }
    const virtualFile = new File([csvText], 'source-data.csv', { type: 'text/csv' });
    setCurrentFile(virtualFile);
    handleFileSelect(virtualFile);
    setIsPastedStaged(true);
  }, [csvText, isFr, handleFileSelect]);

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    setCurrentFile(null);
    setCsvText('');
    setIsPastedStaged(false);
  }, [handleWorkflowReset]);

  const handleDownload = useCallback(() => {
    if (!result?.data) return;
    const filename = result.filename || resolveConvertedFilename(mode, stagedFile, 'csv-to-json', isFr);
    downloadBlob(result.data, filename);
  }, [result, mode, stagedFile, isFr]);

  const pageTitle = t.tools['csv-to-json']?.title ?? (isFr ? 'CSV en JSON' : 'CSV to JSON');
  const pageDesc =
    t.tools['csv-to-json']?.description ??
    (isFr
      ? 'Convertissez vos fichiers CSV en JSON instantanément dans votre navigateur.'
      : 'Convert CSV to JSON instantly in your browser.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.excelSpreadsheets, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="csv-to-json"
          isFr={isFr}
          getCurrentFile={() => stagedFile}
          getCurrentText={() => csvText}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="csv-to-json"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!isCompleted && !isProcessing && !isStaged && (
            <CsvJsonModeSelector
              inputMode={mode}
              direction="csv-to-json"
              onSetInputMode={setMode}
              isFr={isFr}
            />
          )}

          <CsvToJsonScenes
            mode={mode}
            isStaged={isStaged}
            isCompleted={isCompleted}
            isProcessing={isProcessing}
            sourceFormat={sourceFormat}
            targetFormat={targetFormat}
            stagedFile={stagedFile}
            csvText={csvText}
            onCsvTextChange={setCsvText}
            onSubmitPaste={handleValidatePaste}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileSelected={validateAndSetFile}
            optionsSlot={
              <CsvToJsonOptions
                delimiter={delimiter}
                onDelimiterChange={setDelimiter}
                encoding={encoding}
                onEncodingChange={setEncoding}
                outputFormat={outputFormat}
                onOutputFormatChange={setOutputFormat}
                indentation={indentation}
                onIndentationChange={setIndentation}
                dynamicTyping={dynamicTyping}
                onDynamicTypingChange={setDynamicTyping}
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
              filename={result.filename || 'converted.json'}
              text={textOutput}
              onDownload={handleDownload}
              downloadLabel={isFr ? 'Télécharger le fichier JSON' : 'Download JSON file'}
              copyLabel={isFr ? 'Copier le JSON' : 'Copy JSON'}
              copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              formatTag="JSON · UTF-8"
            />
          )}
        </div>

        <DocumentNextActionModal
          toolId="csv-to-json"
          isOpen={isNextActionOpen}
          onClose={() => setIsNextActionOpen(false)}
          resultBlob={result?.data}
          resultFilename={result?.filename || 'converted.json'}
          formatType="json"
        />
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
