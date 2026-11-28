import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { Eye } from 'lucide-react';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  DocumentNextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { ExcelToPdfSheetSelector } from '@/components/excel-to-pdf';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createExcelToPdfEngine,
  type ExcelToPdfMetadata,
} from '@/engine/engines/excel-to-pdf-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateExcelFile,
  parseExcelSheets,
  openPdfPreview,
} from '@/lib/excel-to-pdf-logic';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';
import { useLocale } from '@/hooks/use-locale';

export default function ExcelToPdf() {
  const { t, isFr } = useLocale();
  const tc = (t.excelToPdf ?? {}) as Record<string, string>;

  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState('');

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const engine = useMemo(
    () =>
      createExcelToPdfEngine({
        isFr,
        sheet: selectedSheet,
      }),
    [selectedSheet, isFr]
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
    toolSlug: 'excel-to-pdf',
    category: 'excelSpreadsheets',
    acceptedMimeTypes: [
      '.xlsx',
      '.xls',
      '.ods',
      '.csv',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/vnd.oasis.opendocument.spreadsheet',
      'text/csv',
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

  const validateAndSetFile = useCallback(
    async (file: File) => {
      const validation = validateExcelFile(file, isFr);
      if (!validation.isValid) {
        toast({
          variant: 'destructive',
          title: validation.errorTitle || (isFr ? 'Fichier non supporté' : 'Unsupported file'),
          description: validation.errorDesc,
        });
        return;
      }
      setCurrentFile(file);
      handleFileSelect(file);

      const parsedSheets = await parseExcelSheets(file);
      setSheets(parsedSheets);
      setSelectedSheet(parsedSheets[0] || '');
    },
    [handleFileSelect, isFr]
  );

  useEffect(() => {
    if (inputFile) {
      setCurrentFile(inputFile);
      parseExcelSheets(inputFile).then((parsedSheets) => {
        setSheets(parsedSheets);
        setSelectedSheet(parsedSheets[0] || '');
      });
    }
  }, [inputFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile) {
        validateAndSetFile(droppedFile);
      }
    },
    [validateAndSetFile]
  );

  const handleReset = useCallback(() => {
    setCurrentFile(null);
    setSheets([]);
    setSelectedSheet('');
    handleWorkflowReset();
    setIsNextActionOpen(false);
  }, [handleWorkflowReset]);

  const handleDownload = useCallback(() => {
    if (!result?.data || !result.filename) return;
    downloadBlob(result.data, result.filename);
  }, [result]);

  const handleOpenPreview = useCallback(() => {
    if (!result?.data) return;
    openPdfPreview(result.data);
  }, [result]);

  const metadata = result?.metadata as ExcelToPdfMetadata | undefined;
  const pageTitle = t.tools?.['excel-to-pdf']?.title ?? (isFr ? 'Excel en PDF' : 'Excel to PDF');
  const pageDesc =
    t.tools?.['excel-to-pdf']?.description ??
    (isFr
      ? 'Convertissez vos feuilles de calcul Excel (.xlsx, .xls) en documents PDF haute fidélité.'
      : 'Convert Excel spreadsheets (.xlsx, .xls) to high-fidelity PDF documents.');

  const metadataSummary = useMemo(() => {
    if (!metadata?.sheetNames) return undefined;
    const count = metadata.sheetNames.length;
    return `${count} ${isFr ? 'feuille(s)' : 'sheet(s)'}`;
  }, [metadata, isFr]);

  return (
    <ToolPageLayout
      breadcrumb={[
        t.nav?.breadcrumb?.home ?? 'Accueil',
        t.nav?.breadcrumb?.excelSpreadsheets ?? 'Feuilles de calcul',
        pageTitle,
      ]}
      title={
        <ReciprocalTitle
          currentSlug="excel-to-pdf"
          isFr={isFr}
          getCurrentFile={() => currentFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="excel-to-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {/* ─── SCENE 1 : ARCHITECTURAL DOUBLE-BEZEL UPLOAD BOX ─── */}
            {!currentFile && !result && !isProcessing && (
              <ConversionDropzone
                sourceFormat={sourceFormat}
                title={isFr ? 'Glissez-déposez votre feuille Excel' : 'Drag & drop your Excel spreadsheet here'}
                description={
                  isFr
                    ? 'ou cliquez pour parcourir vos dossiers et convertir en tableau PDF vectoriel (.pdf).'
                    : 'or click to browse your files and convert to vector PDF document (.pdf).'
                }
                buttonLabel={isFr ? 'Sélectionner un fichier' : 'Select a file'}
                isDragging={isDragging}
                onFileSelected={validateAndSetFile}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              />
            )}

            {/* ─── SCENE 2 : STANDARDIZED ARCHITECTURAL STAGING ─── */}
            {currentFile && !result && !isProcessing && (
              <ConversionStaging
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                sourceFile={currentFile}
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en PDF' : 'Convert to PDF')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? 'Changer de fichier' : 'Change file')}
                onConvert={handleExecute}
                onReset={handleReset}
                optionsSlot={
                  <ExcelToPdfSheetSelector
                    sheets={sheets}
                    selectedSheet={selectedSheet}
                    onSelectSheet={setSelectedSheet}
                    label={tc.sheetLabel ?? (isFr ? 'Feuille à convertir' : 'Sheet to convert')}
                  />
                }
              />
            )}

            {/* ─── SCENE 3 : UNIFIED KINETIC CONDUIT ─── */}
            {isProcessing && (
              <ConversionConduit
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                fileName={currentFile?.name}
                statusLabel={
                  progress?.message ??
                  (tc.converting ?? (isFr ? 'Conversion du tableau en cours...' : 'Converting spreadsheet...'))
                }
              />
            )}

            {/* ─── SCENE 4 : HEROIC UNBOXED RESULT ─── */}
            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.data.size}
                resultMetadataText={metadataSummary}
                downloadBtnLabel={tc.downloadPdf ?? (isFr ? 'Télécharger le fichier PDF' : 'Download PDF file')}
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Convertir un autre document' : 'Convert another document')}
                onDownload={handleDownload}
                onReset={handleReset}
                extraActions={
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleOpenPreview}
                      className="h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-[color,background-color,border-color,opacity,box-shadow,transform] flex items-center gap-2.5 shadow-sm cursor-pointer"
                    >
                      <Eye size={16} strokeWidth={2.2} />
                      <span>{isFr ? "Ouvrir l'aperçu PDF" : 'Open PDF preview'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsNextActionOpen(true)}
                      className="h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-[color,background-color,border-color,opacity,box-shadow,transform] flex items-center gap-2.5 shadow-sm cursor-pointer"
                    >
                      <span>{isFr ? 'Actions suivantes' : 'Next actions'}</span>
                    </button>
                  </div>
                }
              />
            )}
          </AnimatePresence>

          {/* Continuum Modal */}
          {result && (
            <DocumentNextActionModal
              toolId="excel-to-pdf"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.data}
              resultFilename={result.filename}
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
