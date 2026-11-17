import React from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { TextPreviewDialog, ReciprocalTitle, DocumentNextActionModal } from '@/components/conversion';
import { useCsvJsonWorkflow } from '@/hooks/use-csv-json-workflow';
import { CsvJsonFlow, CsvJsonModeSelector } from '@/components/csv-to-json';

export function JsonToCsvLegacyBridge({ toolSlug = 'json-to-csv' }: { toolSlug?: string }) {
  const { t, isFr } = useLocale();
  const workflow = useCsvJsonWorkflow(isFr, 'json-to-csv');
  const {
    direction,
    inputMode,
    setInputMode,
    result,
    isProcessing,
    isStaged,
    previewOpen,
    setPreviewOpen,
    isNextActionOpen,
    setIsNextActionOpen,
    targetFormat,
    handleToggleDirection,
    handleDownload,
  } = workflow;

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
          currentSlug={toolSlug}
          isFr={isFr}
          getCurrentFile={() => workflow.file}
          getCurrentText={() => workflow.rawText}
          onSwap={(newSlug) => {
            handleToggleDirection(newSlug as any);
          }}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug={toolSlug}
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {!result && !isProcessing && !isStaged && (
            <CsvJsonModeSelector
              inputMode={inputMode}
              direction={direction}
              onSetInputMode={setInputMode}
              isFr={isFr}
            />
          )}

          <CsvJsonFlow workflow={workflow} isFr={isFr} />

          {result && (
            <TextPreviewDialog
              open={previewOpen}
              onOpenChange={setPreviewOpen}
              filename={result.filename}
              text={result.textOutput}
              onDownload={handleDownload}
              downloadLabel={
                isFr
                  ? `Télécharger le fichier ${targetFormat.name}`
                  : `Download ${targetFormat.name} file`
              }
              copyLabel={
                isFr
                  ? `Copier le ${targetFormat.name}`
                  : `Copy ${targetFormat.name}`
              }
              copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              formatTag={`${targetFormat.name} · UTF-8`}
            />
          )}
        </div>

        <DocumentNextActionModal
          toolId={toolSlug}
          isOpen={isNextActionOpen}
          onClose={() => setIsNextActionOpen(false)}
          resultBlob={result?.blob}
          resultFilename={result?.filename}
          formatType="csv"
        />
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
