import { useState, useMemo } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  DocumentNextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToast } from '@/hooks/use-toast';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPdfToExcelEngine } from '@/engine/engines/pdf-to-excel-engine';
import {
  getSourceFormat,
  getTargetFormat,
  type PdfToExcelExecuteOptions,
} from '@/lib/pdf-to-excel-logic';
import { downloadBlob } from '@/lib/download';
import {
  PdfToExcelScenes,
  PdfToExcelOptionsComponent,
} from '@/components/pdf-to-excel';

export default function PdfToExcel() {
  const { t, isFr } = useLocale();
  const { toast } = useToast();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const [options] = useState<PdfToExcelExecuteOptions>({});
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const engine = useMemo(
    () =>
      createPdfToExcelEngine({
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
    handleReset,
  } = useToolWorkflow<File, Blob>({
    engine,
    toolSlug: 'pdf-to-excel',
    category: 'documents',
    acceptedMimeTypes: ['application/pdf', '.pdf'],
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

  const pageTitle =
    t.tools['pdf-to-excel']?.title ??
    (isFr ? 'PDF en Excel' : 'PDF to Excel');
  const pageDesc =
    t.tools['pdf-to-excel']?.description ??
    (isFr
      ? 'Convertissez vos documents PDF en classeurs Microsoft Excel éditables (.xlsx).'
      : 'Convert PDF documents into editable Microsoft Excel (.xlsx) workbooks.');

  const isStaged = Boolean(inputFile) && !result && !isProcessing;
  const isCompleted = Boolean(result) && !isProcessing;

  const handleConvert = () => {
    if (!inputFile) return;
    handleExecute();
  };

  const handleDownload = () => {
    if (result) {
      downloadBlob(result.data, result.filename);
    }
  };

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.pdf, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="pdf-to-excel"
          isFr={isFr}
          getCurrentFile={() => inputFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="pdf-to-excel"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <PdfToExcelScenes
            isStaged={isStaged}
            isCompleted={isCompleted}
            isProcessing={isProcessing}
            sourceFormat={sourceFormat}
            targetFormat={targetFormat}
            stagedFile={inputFile}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileSelected={handleFileSelect}
            optionsSlot={
              <PdfToExcelOptionsComponent
                isFr={isFr}
                file={inputFile}
              />
            }
            onConvert={handleConvert}
            onReset={handleReset}
            result={result}
            onDownload={handleDownload}
            onOpenNextActions={() => setIsNextActionOpen(true)}
            isFr={isFr}
          />

          {/* Modal Continuum pour actions suivantes */}
          <DocumentNextActionModal
            toolId="pdf-to-excel"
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
