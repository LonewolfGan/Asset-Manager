import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  TextPreviewDialog,
  ReciprocalTitle,
  DocumentNextActionModal,
} from '@/components/conversion';
import { ExcelToCsvOptions, ExcelToCsvResultActions } from '@/components/excel-to-csv';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createExcelToCsvEngine,
  type ExcelToCsvMetadata,
} from '@/engine/engines/excel-to-csv-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateExcelFile,
  parseWorkbookSheets,
  parseSheetPreview,
} from '@/lib/excel-to-csv-logic';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';
import { useLocale } from '@/hooks/use-locale';

export default function ExcelToCsv() {
  const { t, isFr } = useLocale();
  const tc = (t.excelToCsv ?? {}) as Record<string, string>;

  const [isDragging, setIsDragging] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [delimiter, setDelimiter] = useState(',');
  const [previewData, setPreviewData] = useState<{ headers: string[]; rows: any[][] }>({
    headers: [],
    rows: [],
  });

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const engine = useMemo(
    () => createExcelToCsvEngine({ isFr, sheet: selectedSheet, delimiter }),
    [selectedSheet, delimiter, isFr]
  );

  const {
    inputFile,
    result,
    isProcessing,
    progress,
    handleFileSelect,
    handleExecute,
    handleReset: handleWorkflowReset,
  } = useToolWorkflow<File, Blob>({
    engine,
    toolSlug: 'excel-to-csv',
    category: 'excelSpreadsheets',
    acceptedMimeTypes: [
      '.xlsx',
      '.xls',
      '.ods',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/vnd.oasis.opendocument.spreadsheet',
    ],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: true,
    onError: (err) => {
      toast({
        variant: 'destructive',
        title: isFr ? 'Erreur de conversion' : 'Conversion error',
        description: typeof err === 'string' ? err : err.message,
      });
    },
  });

  const updatePreview = useCallback(async (file: File, sheetName?: string) => {
    try {
      const buf = await file.arrayBuffer();
      const preview = await parseSheetPreview(buf, sheetName);
      setPreviewData(preview);
    } catch {
      setPreviewData({ headers: [], rows: [] });
    }
  }, []);

  const validateAndSetFile = useCallback(
    async (file: File) => {
      const validation = validateExcelFile(file, isFr);
      if (!validation.isValid) {
        toast({
          variant: 'destructive',
          title: validation.errorTitle || (isFr ? 'Fichier non supporté' : 'Unsupported file'),
          description: validation.errorDesc || validation.error,
        });
        return;
      }
      setCurrentFile(file);
      handleFileSelect(file);

      const buf = await file.arrayBuffer();
      const parsedSheets = await parseWorkbookSheets(buf);
      setSheets(parsedSheets);
      const firstSheet = parsedSheets[0] || '';
      setSelectedSheet(firstSheet);
      await updatePreview(file, firstSheet);
    },
    [handleFileSelect, isFr, updatePreview]
  );

  useEffect(() => {
    if (inputFile && inputFile !== currentFile) {
      setCurrentFile(inputFile);
      inputFile.arrayBuffer().then(async (buf) => {
        const parsedSheets = await parseWorkbookSheets(buf);
        setSheets(parsedSheets);
        const firstSheet = parsedSheets[0] || '';
        setSelectedSheet(firstSheet);
        await updatePreview(inputFile, firstSheet);
      }).catch(() => {});
    }
  }, [inputFile, currentFile, updatePreview]);

  const handleSelectSheet = useCallback(
    async (sheet: string) => {
      setSelectedSheet(sheet);
      if (currentFile) await updatePreview(currentFile, sheet);
    },
    [currentFile, updatePreview]
  );

  const handleReset = useCallback(() => {
    setCurrentFile(null);
    setSheets([]);
    setSelectedSheet('');
    setPreviewData({ headers: [], rows: [] });
    handleWorkflowReset();
    setIsPreviewOpen(false);
    setIsNextActionOpen(false);
  }, [handleWorkflowReset]);

  const handleDownload = useCallback(() => {
    if (!result?.data || !result.filename) return;
    downloadBlob(result.data, result.filename);
  }, [result]);

  const metadata = result?.metadata as ExcelToCsvMetadata | undefined;
  const pageTitle = t.tools?.['excel-to-csv']?.title ?? (isFr ? 'Excel en CSV' : 'Excel to CSV');
  const pageDesc =
    t.tools?.['excel-to-csv']?.description ??
    (isFr
      ? 'Convertissez les feuilles Excel au format CSV directement dans votre navigateur.'
      : 'Convert Excel sheets to CSV format in your browser.');

  const metadataSummary = useMemo(() => {
    if (!metadata) return undefined;
    const rows = metadata.rowsCount || 0;
    return `${rows} ${isFr ? 'lignes exportées' : 'rows exported'}`;
  }, [metadata, isFr]);

  return (
    <ToolPageLayout
      breadcrumb={[t.nav?.breadcrumb?.home ?? 'Accueil', t.nav?.breadcrumb?.excelSpreadsheets ?? 'Feuilles de calcul', pageTitle]}
      title={<ReciprocalTitle currentSlug="excel-to-csv" isFr={isFr} getCurrentFile={() => currentFile} fallbackTitle={pageTitle} />}
      description={pageDesc}
      seoSlug="excel-to-csv"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {!currentFile && !result && !isProcessing && (
              <ConversionDropzone
                sourceFormat={sourceFormat}
                title={isFr ? 'Glissez-déposez votre classeur Excel' : 'Drag & drop your Excel workbook here'}
                description={isFr ? 'ou cliquez pour parcourir vos dossiers et convertir en données délimitées (.csv).' : 'or click to browse your files and convert to delimited data (.csv).'}
                buttonLabel={isFr ? 'Sélectionner un fichier' : 'Select a file'}
                isDragging={isDragging}
                onFileSelected={validateAndSetFile}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files?.[0]; if (f) validateAndSetFile(f); }}
              />
            )}

            {currentFile && !result && !isProcessing && (
              <ConversionStaging
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                sourceFile={currentFile}
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en CSV' : 'Convert to CSV')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? 'Changer de classeur' : 'Change workbook')}
                onConvert={handleExecute}
                onReset={handleReset}
                optionsSlot={
                  <ExcelToCsvOptions
                    sheets={sheets}
                    selectedSheet={selectedSheet}
                    onSelectSheet={handleSelectSheet}
                    sheetLabel={tc.sheetLabel}
                    delimiter={delimiter}
                    onSelectDelimiter={setDelimiter}
                    delimiterLabel={isFr ? 'Séparateur CSV de sortie' : 'Output CSV delimiter'}
                    previewData={previewData}
                    previewLabel={isFr ? 'Aperçu de la feuille' : 'Sheet preview'}
                    isFr={isFr}
                  />
                }
              />
            )}

            {isProcessing && (
              <ConversionConduit
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                fileName={currentFile?.name}
                statusLabel={progress?.message ?? (tc.converting ?? (isFr ? 'Extraction des données en cours...' : 'Extracting data...'))}
              />
            )}

            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.data.size}
                resultMetadataText={metadataSummary}
                downloadBtnLabel={tc.downloadCsv ?? (isFr ? 'Télécharger le fichier .csv' : 'Download .csv file')}
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Convertir un autre classeur' : 'Convert another workbook')}
                onDownload={handleDownload}
                onReset={handleReset}
                extraActions={
                  <ExcelToCsvResultActions
                    csvText={metadata?.textOutput ?? ''}
                    onOpenPreview={() => setIsPreviewOpen(true)}
                    onOpenNextAction={() => setIsNextActionOpen(true)}
                    isFr={isFr}
                  />
                }
              />
            )}
          </AnimatePresence>

          {result && (
            <TextPreviewDialog
              open={isPreviewOpen}
              onOpenChange={setIsPreviewOpen}
              filename={result.filename}
              text={metadata?.textOutput ?? ''}
              formatTag="CSV · UTF-8"
              onDownload={handleDownload}
              copyLabel={isFr ? 'Copier le CSV' : 'Copy CSV'}
              copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              downloadLabel={tc.downloadCsv ?? (isFr ? 'Télécharger le fichier .csv' : 'Download .csv file')}
            />
          )}

          {result && (
            <DocumentNextActionModal
              toolId="excel-to-csv"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.data}
              resultFilename={result.filename}
              formatType="csv"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
