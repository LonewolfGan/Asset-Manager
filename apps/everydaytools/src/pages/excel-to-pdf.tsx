import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  NextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useExcelToPdfWorkflow } from '@/hooks/use-excel-to-pdf-workflow';
import { ExcelToPdfSheetSelector } from '@/components/excel-to-pdf';

export default function ExcelToPdf() {
  const {
    t,
    tc,
    isFr,
    sourceFormat,
    targetFormat,
    file,
    sheets,
    selectedSheet,
    setSelectedSheet,
    result,
    isProcessing,
    isDragging,
    validateAndSetFile,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleReset,
    handleConvert,
    handleDownload,
    handleOpenPreview,
  } = useExcelToPdfWorkflow();

  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const pageTitle = t.tools['excel-to-pdf']?.title ?? (isFr ? 'Excel en PDF' : 'Excel to PDF');
  const pageDesc =
    t.tools['excel-to-pdf']?.description ??
    (isFr
      ? 'Convertissez vos feuilles de calcul Excel (.xlsx, .xls) en documents PDF haute fidélité.'
      : 'Convert Excel spreadsheets (.xlsx, .xls) to high-fidelity PDF documents.');

  return (
    <ToolPageLayout
      breadcrumb={[
        t.nav.breadcrumb.home,
        t.nav.breadcrumb.excelSpreadsheets,
        pageTitle,
      ]}
      title={
        <ReciprocalTitle
          currentSlug="excel-to-pdf"
          isFr={isFr}
          getCurrentFile={() => file}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="excel-to-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {!file && !result && !isProcessing && (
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

            {file && !result && !isProcessing && (
              <ConversionStaging
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                sourceFile={file}
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en PDF' : 'Convert to PDF')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? 'Changer de fichier' : 'Change file')}
                onConvert={handleConvert}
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

            {isProcessing && (
              <ConversionConduit
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                fileName={file?.name}
                statusLabel={tc.converting ?? (isFr ? 'Conversion du tableau en cours...' : 'Converting spreadsheet...')}
              />
            )}

            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.sizeAfter}
                downloadBtnLabel={tc.downloadPdf ?? (isFr ? 'Télécharger le fichier PDF' : 'Download PDF file')}
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Convertir un autre document' : 'Convert another document')}
                onDownload={handleDownload}
                onReset={handleReset}
                onOpenNextAction={() => setIsNextActionOpen(true)}
                onPreview={handleOpenPreview}
                previewLabel={isFr ? "Ouvrir l'aperçu PDF" : 'Open PDF preview'}
              />
            )}
          </AnimatePresence>

          <NextActionModal
            toolId="excel-to-pdf"
            isOpen={isNextActionOpen}
            onClose={() => setIsNextActionOpen(false)}
            resultBlob={result?.blob}
            resultFilename={result?.filename}
          />
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
