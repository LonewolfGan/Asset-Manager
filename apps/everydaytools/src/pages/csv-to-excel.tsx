import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  ReciprocalTitle,
  DocumentNextActionModal,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { toast } from '@/hooks/use-toast';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import { downloadBlob } from '@/lib/download';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  getSourceFormat,
  getTargetFormat,
  validateCsvFile,
  readEncodedText,
  parseCsvPreview,
  buildExcelFilename,
} from '@/lib/csv-to-excel-logic';
import {
  createCsvToExcelEngine,
} from '@/engine/engines/csv-to-excel-engine';
import {
  CsvToExcelModeSelector,
  CsvToExcelPastePane,
  CsvToExcelOptions,
} from '@/components/csv-to-excel';

export default function CsvToExcel() {
  const { t, isFr } = useLocale();
  const tc = (t as any).csvToExcel || {};
  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(), []);

  const [mode, setMode] = useState<'upload' | 'paste'>('upload');
  const [csvText, setCsvText] = useState('');
  const [isPastedStaged, setIsPastedStaged] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const [delimiter, setDelimiter] = useState(',');
  const [encoding, setEncoding] = useState('utf-8');
  const [isDragging, setIsDragging] = useState(false);
  const [previewData, setPreviewData] = useState<{ headers: string[]; rows: any[][] }>({
    headers: [],
    rows: [],
  });
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const engine = useMemo(
    () => createCsvToExcelEngine({ isFr, delimiter, encoding, autoFitColumns: true }),
    [delimiter, encoding, isFr]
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
    toolSlug: 'csv-to-excel',
    category: 'documents',
    acceptedMimeTypes: [
      '.csv',
      '.tsv',
      '.txt',
      'text/csv',
      'text/plain',
      'text/tab-separated-values',
    ],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: false,
    onError: (err) => {
      toast({
        variant: 'destructive',
        title: isFr ? 'Erreur de conversion' : 'Conversion error',
        description: typeof err === 'string' ? err : err.message,
      });
    },
  });

  const stagedFile = useMemo(() => {
    if (mode === 'upload') return currentFile || inputFile;
    if (mode === 'paste' && isPastedStaged && csvText.trim()) {
      return new File([csvText], isFr ? 'donnees-saisies.csv' : 'pasted-data.csv', { type: 'text/csv' });
    }
    return null;
  }, [mode, currentFile, inputFile, isPastedStaged, csvText, isFr]);

  useEffect(() => {
    let cancelled = false;
    async function update() {
      const text = stagedFile ? await readEncodedText(stagedFile, encoding) : csvText;
      const data = await parseCsvPreview(text, delimiter);
      if (!cancelled) setPreviewData(data);
    }
    update().catch(() => {});
    return () => { cancelled = true; };
  }, [stagedFile, csvText, delimiter, encoding]);

  const validateAndSetFile = useCallback(
    (file: File) => {
      const validation = validateCsvFile(file, isFr);
      if (!validation.isValid) {
        toast({ variant: 'destructive', title: isFr ? 'Format invalide' : 'Invalid format', description: validation.error });
        return;
      }
      setCurrentFile(file);
      handleFileSelect(file);
    },
    [handleFileSelect, isFr]
  );

  const didInitRef = useRef(false);
  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    const handoff = consumeHandoffFile();
    if (handoff) { validateAndSetFile(handoff); return; }
    const text = consumeHandoffText();
    if (text) {
      setMode('paste');
      setCsvText(text);
      setIsPastedStaged(true);
      handleFileSelect(new File([text], 'handoff-data.csv', { type: 'text/csv' }));
    }
  }, [validateAndSetFile, handleFileSelect]);

  const handleValidatePaste = useCallback(() => {
    if (!csvText.trim()) return;
    setIsPastedStaged(true);
    handleFileSelect(new File([csvText], isFr ? 'donnees-saisies.csv' : 'pasted-data.csv', { type: 'text/csv' }));
  }, [csvText, isFr, handleFileSelect]);

  const handleReset = useCallback(() => {
    setCurrentFile(null);
    setIsPastedStaged(false);
    setCsvText('');
    setPreviewData({ headers: [], rows: [] });
    handleWorkflowReset();
  }, [handleWorkflowReset]);

  const handleDownload = useCallback(() => {
    if (!result?.data) return;
    const filename = result.filename || buildExcelFilename(mode, stagedFile || undefined, isFr);
    downloadBlob(result.data, filename);
    setIsNextActionOpen(true);
  }, [result, mode, stagedFile, isFr]);

  const isStaged = (mode === 'upload' && !!stagedFile) || (mode === 'paste' && isPastedStaged && !!stagedFile);
  const isCompleted = !!result;
  const pageTitle = (t.tools as any)['csv-to-excel']?.title ?? (isFr ? 'CSV en Excel' : 'CSV to Excel');
  const pageDesc = (t.tools as any)['csv-to-excel']?.description ?? (isFr ? 'Convertissez instantanément vos fichiers CSV en classeurs Microsoft Excel (.xlsx).' : 'Convert CSV files into clean Microsoft Excel (.xlsx) spreadsheets.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={<ReciprocalTitle currentSlug="csv-to-excel" isFr={isFr} getCurrentFile={() => stagedFile} getCurrentText={() => csvText} fallbackTitle={pageTitle} />}
      description={pageDesc}
      seoSlug="csv-to-excel"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!isCompleted && !isProcessing && !isStaged && (
            <CsvToExcelModeSelector
              mode={mode}
              onModeChange={setMode}
              uploadLabel={tc.tabUpload ?? (isFr ? 'Importer un fichier (.csv)' : 'Upload a file (.csv)')}
              pasteLabel={tc.tabPaste ?? (isFr ? 'Coller des données CSV' : 'Paste CSV data')}
            />
          )}

          <AnimatePresence mode="wait">
            {mode === 'upload' && !isStaged && !isCompleted && !isProcessing && (
              <ConversionDropzone
                sourceFormat={sourceFormat}
                title={isFr ? 'Glissez-déposez votre fichier CSV' : 'Drag & drop your CSV file here'}
                description={isFr ? 'ou cliquez pour parcourir vos dossiers et convertir en classeur Microsoft Excel (.xlsx).' : 'or click to browse your files and convert to Microsoft Excel (.xlsx) workbook.'}
                buttonLabel={isFr ? 'Sélectionner un fichier CSV' : 'Select a CSV file'}
                isDragging={isDragging}
                onFileSelected={validateAndSetFile}
                onDragOver={(e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files?.[0]; if (f) validateAndSetFile(f); }}
              />
            )}

            {mode === 'paste' && !isPastedStaged && !isCompleted && !isProcessing && (
              <CsvToExcelPastePane
                csvText={csvText}
                onCsvTextChange={setCsvText}
                onSubmit={handleValidatePaste}
                placeholder={tc.pastePlaceholder}
                isFr={isFr}
              />
            )}

            {isStaged && stagedFile && !isCompleted && !isProcessing && (
              <ConversionStaging
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                sourceFile={stagedFile}
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en Excel' : 'Convert to Excel')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? 'Changer de données / fichier' : 'Change data / file')}
                optionsSlot={
                  <CsvToExcelOptions
                    delimiter={delimiter}
                    onDelimiterChange={setDelimiter}
                    encoding={encoding}
                    onEncodingChange={setEncoding}
                    previewData={previewData}
                    isFr={isFr}
                  />
                }
                onConvert={handleExecute}
                onReset={handleReset}
              />
            )}

            {isProcessing && (
              <ConversionConduit
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                fileName={stagedFile?.name || (isFr ? 'donnees.csv' : 'data.csv')}
                statusLabel={tc.converting ?? (isFr ? 'Génération du classeur Microsoft Excel XLSX...' : 'Generating Microsoft Excel XLSX workbook...')}
              />
            )}

            {isCompleted && result && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename || 'export.xlsx'}
                resultFileSize={result.data?.size}
                downloadBtnLabel={tc.downloadXlsx ?? (isFr ? 'Télécharger le classeur Excel (.xlsx)' : 'Download Excel workbook (.xlsx)')}
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Convertir un autre fichier CSV' : 'Convert another CSV file')}
                onDownload={handleDownload}
                onReset={handleReset}
                onOpenNextAction={() => setIsNextActionOpen(true)}
              />
            )}
          </AnimatePresence>
        </div>

        <DocumentNextActionModal
          toolId="csv-to-excel"
          isOpen={isNextActionOpen}
          onClose={() => setIsNextActionOpen(false)}
          resultBlob={result?.data}
          resultFilename={result?.filename}
          formatType="xlsx"
        />
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
